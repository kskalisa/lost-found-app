#!/usr/bin/env node

/**
 * Firebase Setup Helper Script
 * Run this script to check your Firebase configuration
 */

const fs = require('fs');
const path = require('path');

console.log('🔍 Checking Firebase Configuration...\n');

// Check if .env file exists
const envPath = path.join(__dirname, '.env');
const envTemplatePath = path.join(__dirname, '.env.template');

if (!fs.existsSync(envPath)) {
  console.log('⚠️  .env file not found!');
  console.log('📋 Creating .env file from template...\n');
  
  if (fs.existsSync(envTemplatePath)) {
    fs.copyFileSync(envTemplatePath, envPath);
    console.log('✅ .env file created from template');
    console.log('📝 Please edit .env file with your Firebase configuration values\n');
  } else {
    console.log('❌ .env.template file not found');
  }
} else {
  console.log('✅ .env file found');
}

// Check Firebase configuration files
const firebaseFiles = [
  'src/config/firebase.ts',
  'src/config/firebase-enhanced.ts'
];

firebaseFiles.forEach(file => {
  const filePath = path.join(__dirname, file);
  if (fs.existsSync(filePath)) {
    console.log(`✅ ${file} exists`);
  } else {
    console.log(`❌ ${file} not found`);
  }
});

console.log('\n📋 Next Steps:');
console.log('1. Copy .env.template to .env if not already done');
console.log('2. Enable Firebase services in console');
console.log('3. Test the configuration with npm run dev');
console.log('4. Check the browser console for any errors');
