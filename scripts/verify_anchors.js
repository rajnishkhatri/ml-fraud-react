#!/usr/bin/env node

/**
 * Verify that anchor links in JSX components match markdown headings
 * GitHub markdown anchors: lowercase, spaces->hyphens, special chars removed
 */

import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// Function to generate GitHub markdown anchor from heading
function generateAnchor(text) {
  return text
    .toLowerCase()
    .replace(/[^\w\s-]/g, '') // Remove special chars except hyphens
    .replace(/\s+/g, '-')     // Replace spaces with hyphens
    .replace(/-+/g, '-')       // Collapse multiple hyphens
    .replace(/^-|-$/g, '');   // Remove leading/trailing hyphens
}

// Extract anchors from JSX file
function extractJSXAnchors(jsxPath) {
  const content = fs.readFileSync(jsxPath, 'utf8');
  const anchorRegex = /anchor="([^"]+)"/g;
  const anchors = [];
  let match;
  
  while ((match = anchorRegex.exec(content)) !== null) {
    anchors.push({
      anchor: match[1],
      line: content.substring(0, match.index).split('\n').length
    });
  }
  
  return anchors;
}

// Extract headings from markdown file
function extractMarkdownHeadings(mdPath) {
  const content = fs.readFileSync(mdPath, 'utf8');
  const headingRegex = /^(#{1,6})\s+(.+)$/gm;
  const headings = [];
  let match;
  
  while ((match = headingRegex.exec(content)) !== null) {
    const level = match[1].length;
    const text = match[2].trim();
    const anchor = generateAnchor(text);
    headings.push({
      level,
      text,
      anchor,
      line: content.substring(0, match.index).split('\n').length
    });
  }
  
  return headings;
}

// Main verification - check both guides
const guides = [
  {
    name: 'Banking Fraud',
    jsx: path.join(__dirname, '../src/components/BankingFraudFirstPrinciplesGuide.jsx'),
    md: path.join(__dirname, '../docs/banking-fraud-first-principles-companion.md')
  },
  {
    name: 'Crypto Fraud',
    jsx: path.join(__dirname, '../src/components/CryptoFraudFirstPrinciplesGuide.jsx'),
    md: path.join(__dirname, '../docs/crypto-fraud-first-principles-companion.md')
  }
];

let totalErrors = 0;
let totalWarnings = 0;

guides.forEach(({ name, jsx, md }) => {
  if (!fs.existsSync(jsx) || !fs.existsSync(md)) {
    console.log(`⏭️  Skipping ${name} (files not found)`);
    return;
  }
  
  console.log(`\n${'='.repeat(60)}`);
  console.log(`🔍 Verifying ${name} Guide...`);
  console.log('='.repeat(60) + '\n');

  const jsxAnchors = extractJSXAnchors(jsx);
  const mdHeadings = extractMarkdownHeadings(md);

// Create lookup map
const headingMap = new Map();
mdHeadings.forEach(h => {
  headingMap.set(h.anchor, h);
  // Also store by text for easier lookup
  headingMap.set(h.text.toLowerCase(), h);
});

console.log(`Found ${jsxAnchors.length} anchor references in JSX`);
console.log(`Found ${mdHeadings.length} headings in markdown\n`);

let errors = [];
let warnings = [];
let success = [];

jsxAnchors.forEach(({ anchor, line }) => {
  const heading = headingMap.get(anchor);
  
  if (heading) {
    success.push({ anchor, heading: heading.text, line });
  } else {
    // Try to find similar headings
    const similar = mdHeadings.filter(h => 
      h.anchor.includes(anchor) || anchor.includes(h.anchor)
    );
    
    if (similar.length > 0) {
      warnings.push({
        anchor,
        line,
        suggested: similar.map(s => ({ text: s.text, anchor: s.anchor }))
      });
    } else {
      errors.push({ anchor, line });
    }
  }
});

// Print results
if (success.length > 0) {
  console.log('✅ Valid anchors:');
  success.forEach(({ anchor, heading }) => {
    console.log(`   ✓ ${anchor} → "${heading}"`);
  });
  console.log('');
}

if (warnings.length > 0) {
  console.log('⚠️  Possible mismatches (similar headings found):');
  warnings.forEach(({ anchor, line, suggested }) => {
    console.log(`   ⚠ Line ${line}: "${anchor}"`);
    suggested.forEach(s => {
      console.log(`      → Suggested: "${s.text}" (anchor: ${s.anchor})`);
    });
  });
  console.log('');
}

if (errors.length > 0) {
  console.log('❌ Missing anchors:');
  errors.forEach(({ anchor, line }) => {
    console.log(`   ✗ Line ${line}: "${anchor}" - No matching heading found`);
  });
  console.log('');
}

  // Summary
  console.log('📊 Summary:');
  console.log(`   ✅ Valid: ${success.length}`);
  console.log(`   ⚠️  Warnings: ${warnings.length}`);
  console.log(`   ❌ Errors: ${errors.length}`);
  
  totalErrors += errors.length;
  totalWarnings += warnings.length;
  
  if (errors.length === 0 && warnings.length === 0) {
    console.log(`\n🎉 All anchor links are valid for ${name}!`);
  } else {
    console.log(`\n⚠️  Some anchor links need attention for ${name}.`);
  }
});

// Final summary
console.log(`\n${'='.repeat(60)}`);
console.log('📊 Overall Summary:');
console.log(`   ✅ Total Valid: ${guides.reduce((sum, g) => {
  if (!fs.existsSync(g.jsx) || !fs.existsSync(g.md)) return sum;
  const anchors = extractJSXAnchors(g.jsx);
  const headings = extractMarkdownHeadings(g.md);
  const headingMap = new Map();
  headings.forEach(h => headingMap.set(h.anchor, h));
  return sum + anchors.filter(a => headingMap.has(a.anchor)).length;
}, 0)}`);
console.log(`   ⚠️  Total Warnings: ${totalWarnings}`);
console.log(`   ❌ Total Errors: ${totalErrors}`);
console.log('='.repeat(60));

if (totalErrors === 0 && totalWarnings === 0) {
  console.log('\n🎉 All anchor links are valid across all guides!');
  process.exit(0);
} else {
  console.log('\n⚠️  Some anchor links need attention.');
  process.exit(1);
}
