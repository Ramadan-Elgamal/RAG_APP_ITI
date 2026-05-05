# RAG Document Q&A UI

A modern web interface for your RAG (Retrieval-Augmented Generation) system that allows you to ask questions about your documents.

## Features

✨ **Modern UI** - Clean, intuitive interface with real-time feedback
🔒 **Security** - Built-in prompt injection detection
⚡ **Fast** - Instant search and AI-powered answers
📚 **Smart Retrieval** - Finds relevant document chunks and generates accurate answers
🎨 **Responsive** - Works seamlessly on desktop and mobile devices

## Setup

### Prerequisites

- Node.js (v16 or higher)
- Chroma DB running on `localhost:8000`
- OpenAI API Key

### Installation

1. **Install dependencies**

   ```bash
   npm install
   ```

2. **Create `.env` file** in the project root:

   ```
   OPENAI_API_KEY=your-api-key-here
   ```

3. **Ensure ChromaDB is running with Docker**

   ```bash
   docker run -p 8000:8000 ghcr.io/chroma-core/chroma:latest
   ```

   Or if you have ChromaDB installed locally:

   ```bash
   chroma run --host localhost --port 8000
   ```

4. **Create your document file**
   - Place your content in `document.txt` in the project root
   - This is the document that will be indexed and searchable

### Running the Server

```bash
node server.js
```

The UI will be available at `http://localhost:3000`

## Usage

1. Open `http://localhost:3000` in your browser
2. Wait for the initialization message (the system will index your document.txt)
3. Ask questions about your document
4. View the AI-generated answer and relevant context chunks

## Project Structure

```
RAG-02/
├── server.js                 # Express backend with RAG logic
├── script.js                 # Original RAG script (reference)
├── document.txt              # Your document to index (create this)
├── hash_doc                  # Hash cache for change detection
├── public/
│   ├── index.html           # Main UI page
│   ├── script.js            # Frontend JavaScript
│   └── style.css            # UI styling
├── package.json             # Dependencies
└── .env                      # Environment variables (create this)
```

## How It Works

1. **Document Indexing**: On startup, the script reads `document.txt` and splits it into chunks
2. **Embedding Generation**: Each chunk is converted to embeddings using OpenAI's API
3. **Storage**: Embeddings are stored in ChromaDB for fast retrieval
4. **Query Processing**: When you ask a question:
   - Your question is converted to embeddings
   - Similar chunks are retrieved from ChromaDB
   - The question and relevant chunks are sent to GPT-4
   - An answer is generated based on the context
5. **Security**: All inputs are validated against prompt injection

## API Endpoints

### POST `/api/initialize`

Initialize the RAG system and index the document.

Response:

```json
{
  "success": true,
  "indexed": true,
  "chunkCount": 42
}
```

### POST `/api/query`

Submit a question and get an answer.

Request:

```json
{
  "query": "Your question here"
}
```

Response:

```json
{
  "success": true,
  "query": "Your question here",
  "answer": "AI-generated answer...",
  "relevantChunks": ["chunk1", "chunk2", "chunk3"]
}
```

### GET `/api/health`

Check if the server is running.

Response:

```json
{
  "success": true,
  "message": "RAG server is running"
}
```

## Configuration

### Chunk Size

Modify in `server.js`:

```javascript
const Splitter = new RecursiveCharacterTextSplitter({
  chunkSize: 300, // Characters per chunk
  chunkOverlap: 100, // Overlap between chunks
});
```

### Top-K Results

Modify in `server.js`:

```javascript
// Default is 3, change the parameter:
searchRelevantChunks(query, 5); // Returns top 5 chunks
```

### Model Selection

Change the OpenAI model in `server.js`:

```javascript
model: "gpt-4o-mini",  // Change to "gpt-4", "gpt-3.5-turbo", etc.
```

## Troubleshooting

**Issue**: "ChromaDB connection failed"

- Make sure ChromaDB is running on localhost:8000
- Check: `http://localhost:8000`

**Issue**: "OPENAI_API_KEY is not set"

- Create `.env` file with your OpenAI API key
- Restart the server

**Issue**: "document.txt not found"

- Create `document.txt` in the project root before initializing
- Make sure it contains your content

**Issue**: "No embeddings were created"

- Check your OpenAI API key and rate limits
- Check internet connection
- Verify API key has access to embeddings model

## Security Notes

- ✅ Prompt injection detection built-in
- ✅ All user inputs are sanitized
- ✅ Context is always used for answers
- ✅ System prompts prevent jailbreaking
- ⚠️ Keep your OpenAI API key secret

## Performance Tips

- Use optimal chunk size (300-500 characters recommended)
- Index on startup - subsequent queries are fast
- Reduce chunkSize if documents are small
- Use text-embedding-3-small for cost efficiency

## License

MIT

## Support

For issues or questions, check the console logs and API response messages for debugging information.
