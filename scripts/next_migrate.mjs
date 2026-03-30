import fs from 'fs';
import path from 'path';

function walk(dir, callback) {
  const files = fs.readdirSync(dir);
  for (const file of files) {
    const p = path.join(dir, file);
    if (fs.statSync(p).isDirectory()) {
      walk(p, callback);
    } else {
      callback(p);
    }
  }
}

walk('./src', (filePath) => {
  if (!filePath.endsWith('.tsx') && !filePath.endsWith('.ts')) return;
  
  let content = fs.readFileSync(filePath, 'utf-8');
  let original = content;

  // 1. Add "use client" if it has React hooks or DOM interactivity and isn't a type file
  if (
    filePath.endsWith('.tsx') || 
    content.includes('useState') || 
    content.includes('useEffect') ||
    content.includes('useRef') ||
    content.includes('useContext') ||
    content.includes('createContext')
  ) {
    if (!content.includes('"use client"') && !content.includes("'use client'")) {
      content = '"use client";\n\n' + content;
    }
  }

  // 2. Replace react-router-dom with Next.js navigation
  if (content.includes('react-router-dom')) {
    // Replace Link
    content = content.replace(/import\s+\{([^}]*?)Link([^}]*?)\}\s+from\s+['"]react-router-dom['"];?/g, "import { $1 $2 } from 'react-router-dom';\nimport Link from 'next/link';");
    
    // Replace useNavigate
    if (content.includes('useNavigate')) {
      content = content.replace(/useNavigate/g, 'useRouter');
      content = content.replace(/import\s+\{([^}]*?)useRouter([^}]*?)\}\s+from\s+['"]react-router-dom['"];?/g, "import { $1 $2 } from 'react-router-dom';\nimport { useRouter } from 'next/navigation';");
      // If it doesn't already have it, add the import
      if (!content.includes('next/navigation')) {
        content = "import { useRouter } from 'next/navigation';\n" + content;
      }
    }

    // Replace Navigate component (Redirects)
    if (content.includes('<Navigate')) {
       // A bit tricky, but usually used like <Navigate to="/foo" />
       // Better to leave as is and manually fix App.tsx, but let's try mapping it
       content = content.replace(/<Navigate\s+to=(['"{].*?['"}])\s*(replace)?\s*\/?>/g, ""); // strip it or handle manually
    }

    // Clean up empty imports from react-router-dom
    content = content.replace(/import\s+\{\s*\}\s+from\s+['"]react-router-dom['"];?\n?/g, '');
  }

  if (content !== original) {
    fs.writeFileSync(filePath, content);
    console.log(`Updated ${filePath}`);
  }
});
