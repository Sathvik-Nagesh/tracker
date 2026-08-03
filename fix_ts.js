import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const filesToFixReact = [
  'components/CRTOverlay.tsx',
  'components/LeaderboardRow.tsx',
  'components/NavBar.tsx',
  'components/StatCard.tsx',
  'components/TaskCard.tsx',
  'screens/LeaderboardScreen.tsx',
  'screens/ProfileScreen.tsx',
  'screens/TodayScreen.tsx',
];

for (const file of filesToFixReact) {
  const filePath = path.join(__dirname, 'src', file);
  if (fs.existsSync(filePath)) {
    let content = fs.readFileSync(filePath, 'utf-8');
    // Remove `import React from 'react';` or `import React, { ... } from 'react';`
    content = content.replace(/import\s+React\s*(,\s*\{[^}]+\})?\s*from\s+['"]react['"];?/g, (match, p1) => {
      if (p1) {
        return `import ${p1.trim().replace(/^,\s*/, '')} from 'react';`;
      }
      return '';
    });
    // Remove unused `useEffect` in TodayScreen.tsx
    if (file === 'screens/TodayScreen.tsx') {
      content = content.replace(/import\s*\{\s*useState,\s*useEffect\s*\}\s*from\s+['"]react['"];?/, "import { useState } from 'react';");
    }
    fs.writeFileSync(filePath, content, 'utf-8');
  }
}

// Fix AuthContext.tsx
const authPath = path.join(__dirname, 'src/contexts/AuthContext.tsx');
if (fs.existsSync(authPath)) {
  let content = fs.readFileSync(authPath, 'utf-8');
  content = content.replace(/doc,\s*setDoc,\s*getDoc/, 'doc, getDoc'); // guessing `setDoc` is unused here
  content = content.replace(/setDoc,\s*/g, '');
  fs.writeFileSync(authPath, content, 'utf-8');
}

// Fix useEntries.ts
const entriesPath = path.join(__dirname, 'src/hooks/useEntries.ts');
if (fs.existsSync(entriesPath)) {
  let content = fs.readFileSync(entriesPath, 'utf-8');
  content = content.replace(/getDocs,\s*/, '');
  fs.writeFileSync(entriesPath, content, 'utf-8');
}

// Fix useLeaderboard.ts
const leaderPath = path.join(__dirname, 'src/hooks/useLeaderboard.ts');
if (fs.existsSync(leaderPath)) {
  let content = fs.readFileSync(leaderPath, 'utf-8');
  content = content.replace(/query,\s*/, '');
  fs.writeFileSync(leaderPath, content, 'utf-8');
}
