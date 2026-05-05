# Quick Start Guide

## 🚀 Get Started in 3 Steps

### Step 1: Install Dependencies

```bash
npm install
```

### Step 2: Setup Environment Variables

Create a `.env` file in the project root:

```
OPENAI_API_KEY=your-openai-api-key-here
```

Or copy the example:

```bash
cp .env.example .env
# Then edit .env and add your OpenAI API key
```

### Step 3: Start ChromaDB (Using Docker)

Make sure ChromaDB is running:

```bash
# In a separate terminal
docker run -p 8000:8000 ghcr.io/chroma-core/chroma:latest
```

Or if you have ChromaDB installed locally:

```bash
chroma run --host localhost --port 8000
```

### Step 4: Start the RAG Server

Then start the RAG server:

```bash
npm start
```

Open `http://localhost:3000` in your browser and start asking questions!

## 📋 Project Includes

✅ **document.txt** - Sample OS documentation (replace with your content)
✅ **server.js** - Express backend with RAG logic
✅ **public/index.html** - Modern, responsive UI
✅ **public/script.js** - Frontend interaction logic
✅ **public/style.css** - Professional styling
✅ **README.md** - Full documentation

## 🔧 Customization

### Change Your Document

Replace `document.txt` with your own content, then restart the server.

### Adjust Chunk Size

Edit server.js line ~77-80:

```javascript
chunkSize: 300,      // Increase for larger contexts, decrease for smaller
chunkOverlap: 100,   // Overlap between chunks
```

### Different Document

Edit the file path in server.js line ~52:

```javascript
const filePath = "./your-document.txt";
```

## 🎯 Example Questions (for sample OS document)

- "What is an operating system?"
- "List the main functions of an OS"
- "Explain virtual memory"
- "What are system calls?"
- "What types of operating systems exist?"

## 🚨 Troubleshooting

**"ChromaDB connection failed"**

- Make sure ChromaDB is running on localhost:8000
- Command: `chroma run --host localhost --port 8000`

**"OPENAI_API_KEY is not set"**

- Add your API key to the .env file
- Restart the server

**"document.txt not found"**

- Make sure document.txt exists in the project root
- Or edit the file path in server.js

## 📊 Architecture

```
Browser (UI) ←→ Express Server ←→ OpenAI API
                      ↓
                   ChromaDB
                      ↓
                  Embeddings
```

1. **Frontend** - Beautiful React-like UI (vanilla JS)
2. **Backend** - Express server handling RAG logic
3. **Database** - ChromaDB storing embeddings
4. **AI** - OpenAI for embeddings and chat completion

## 💡 Tips

- Questions should be specific and related to your document
- For best results, use documents with 1000+ words
- The system automatically detects and blocks prompt injections
- First query might take a few seconds while initializing
- Embeddings are cached, so updates only occur when file changes

## 🔐 Security

✓ Prompt injection detection built-in
✓ Input validation and sanitization
✓ System prompts prevent jailbreaking
✓ Context-aware responses only

## 📞 Need Help?

Check the browser console (F12) for debugging information.
Look at server logs for backend errors.
