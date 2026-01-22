# ML Fraud Detection: First Principles Guide

An interactive React application that explores Machine Learning fraud detection through a first-principles framework. This guide takes you from surface-level knowledge to irreducible axioms using recursive questioning methodology.

## Features

- **6-Phase Learning Journey**: Baseline → Assumptions → Axioms → Mechanisms → Application → Synthesis
- **Interactive Components**: Expandable sections, quiz validation, animated transitions
- **First Principles Framework**: Deep dive into fundamental truths about ML fraud detection
- **Modern UI**: Built with React 19, Tailwind CSS, and Vite

## Local Development

### Prerequisites

- Node.js 18+ and npm

### Setup

1. Install dependencies:
```bash
npm install
```

2. Start development server:
```bash
npm run dev
```

3. Open your browser to the URL shown (typically `http://localhost:5173`)

### Build for Production

```bash
npm run build
```

The built files will be in the `dist/` directory.

### Preview Production Build

```bash
npm run preview
```

## Deployment

This project is configured for deployment on Vercel:

1. Push code to GitHub repository: `git@github.com:rajnishkhatri/ml-fraud-react.git`
2. Connect repository to Vercel
3. Vercel will automatically detect Vite and deploy

### Vercel Configuration

The `vercel.json` file is already configured with:
- Build command: `npm run build`
- Output directory: `dist`
- Framework: Vite
- SPA routing rewrites

## Project Structure

```
ml-fraud-app/
├── src/
│   ├── components/
│   │   └── MLFraudFirstPrinciplesGuide.jsx
│   ├── App.jsx
│   ├── main.jsx
│   └── index.css
├── index.html
├── vite.config.js
├── package.json
├── tailwind.config.js
├── postcss.config.js
├── vercel.json
└── README.md
```

## Technologies

- **React 19**: UI framework
- **Vite**: Build tool and dev server
- **Tailwind CSS**: Utility-first CSS framework
- **PostCSS**: CSS processing

## License

This project is part of an educational series on ML fraud detection.
