import fs from 'fs';
import path from 'path';
import { pipeline } from '@xenova/transformers';

interface VectorEntry {
    id: string;
    document: string;
    metadata: any;
    embedding: number[];
}

class LocalVectorStore {
    private storagePath: string;
    private entries: VectorEntry[] = [];

    constructor(storagePath: string) {
        this.storagePath = storagePath;
        this.load();
    }

    private load() {
        if (fs.existsSync(this.storagePath)) {
            try {
                const data = fs.readFileSync(this.storagePath, 'utf-8');
                this.entries = JSON.parse(data);
            } catch (err) {
                console.error('Failed to load local vector store:', err);
                this.entries = [];
            }
        }
    }

    private save() {
        const dir = path.dirname(this.storagePath);
        if (!fs.existsSync(dir)) {
            fs.mkdirSync(dir, { recursive: true });
        }
        fs.writeFileSync(this.storagePath, JSON.stringify(this.entries, null, 2), 'utf-8');
    }

    async upsert(ids: string[], documents: string[], metadatas: any[], embeddings: number[][]) {
        for (let i = 0; i < ids.length; i++) {
            const index = this.entries.findIndex(e => e.id === ids[i]);
            const entry = {
                id: ids[i],
                document: documents[i],
                metadata: metadatas[i],
                embedding: embeddings[i]
            };
            if (index !== -1) {
                this.entries[index] = entry;
            } else {
                this.entries.push(entry);
            }
        }
        this.save();
    }

    clear() {
        this.entries = [];
        this.save();
    }

    async query(queryEmbedding: number[], nResults = 5) {
        // Dot product (since embeddings are normalized by the transformer)
        const scoredEntries = this.entries.map(entry => {
            let score = 0;
            for (let i = 0; i < entry.embedding.length; i++) {
                score += entry.embedding[i] * queryEmbedding[i];
            }
            return { ...entry, score };
        });

        // Sort by score descending
        scoredEntries.sort((a, b) => b.score - a.score);

        return scoredEntries.slice(0, nResults).map(e => e.document);
    }
}

class RAGService {
    private vectorStore: LocalVectorStore | null = null;
    private embedder: any;
    private initialized = false;
    private isAvailable = false;

    constructor() {
        const storageDir = path.join(process.cwd(), 'data', 'chromadb');
        const storageFile = path.join(storageDir, 'vectors.json');
        this.vectorStore = new LocalVectorStore(storageFile);
    }

    async initialize() {
        if (this.initialized) return;

        try {
            console.log('⏳ Initializing Local RAG Service (File-based storage)...');
            
            // 1. Initialize local embedding model (sentence-transformers equivalent)
            // Use 'feature-extraction' for text embeddings
            this.embedder = await pipeline('feature-extraction', 'Xenova/all-MiniLM-L6-v2');

            this.isAvailable = true;
            console.log('🚀 RAG Service Initialized (Manual Mode)');
        } catch (error: any) {
            this.isAvailable = false;
            console.error('❌ RAG Service failed to start:', error.message);
        } finally {
            this.initialized = true;
        }
    }

    private async getEmbedding(text: string) {
        if (!this.initialized) await this.initialize();
        if (!this.isAvailable || !this.embedder) return null;
        
        // Xenova pipeline outputs a Tensor object. data is the raw Float32Array.
        const output = await this.embedder(text, { pooling: 'mean', normalize: true });
        return Array.from(output.data) as number[];
    }

    private async indexCanteens() {
        if (!this.initialized) await this.initialize();
        if (!this.isAvailable || !this.vectorStore) return;
        
        const filePath = path.join(process.cwd(), 'src/data/canteens.json');
        if (!fs.existsSync(filePath)) {
            console.log('⚠️ Canteens file not found at:', filePath);
            return;
        }

        try {
            console.log('🍱 Indexing canteens...');
            const fileContent = fs.readFileSync(filePath, 'utf-8');
            const canteens = JSON.parse(fileContent);
            
            let indexedCount = 0;
            for (const canteen of canteens) {
                // Chunking by individual canteen
                const menuItems = (canteen.menu || []).map((m: any) => `${m.name} which costs ₹${m.price}`).join(', ');
                const doc = `Canteen Name: ${canteen.name}. Location: ${canteen.location}. Menu: ${menuItems || 'No menu available'}`;
                const id = `canteen_${canteen.id}`;
                const embedding = await this.getEmbedding(doc);
                
                if (embedding) {
                    await this.vectorStore.upsert([id], [doc], [{ type: 'canteen', name: canteen.name }], [embedding]);
                    indexedCount++;
                }
            }
            console.log(`✅ Indexed ${indexedCount} canteens.`);
        } catch (err) {
            console.error('❌ Failed to index canteens:', err);
        }
    }

    private async indexUserContent(filePath: string) {
        if (!this.initialized) await this.initialize();
        if (!this.isAvailable || !this.vectorStore) return;
        if (!fs.existsSync(filePath)) return;

        const username = path.basename(path.dirname(filePath));
        try {
            const fileData = fs.readFileSync(filePath, 'utf-8');
            if (!fileData) return;
            
            const posts = JSON.parse(fileData);
            if (!Array.isArray(posts)) return;

            console.log(`📝 Indexing ${posts.length} posts for user: ${username}...`);
            let indexedCount = 0;

            for (const post of posts) {
                // Chunking by individual post content
                const doc = `Post by ${username}: The post title is \"${post.title}\" and the content is \"${post.content}\". It is a ${post.type} type post. Posted on: ${post.createdAt || 'unknown date'}.`;
                const id = `post_${post.id || Math.random().toString(36).substr(2, 9)}`;
                const embedding = await this.getEmbedding(doc);

                if (embedding) {
                    await this.vectorStore.upsert([id], [doc], [{ type: 'post', username, title: post.title }], [embedding]);
                    indexedCount++;
                }
            }
            console.log(`✅ Indexed ${indexedCount} posts for ${username}.`);
        } catch (err) {
            console.error(`❌ Failed to index user content for ${username}:`, err);
        }
    }

    async reindexAll() {
        if (!this.initialized) await this.initialize();
        if (!this.isAvailable || !this.vectorStore) {
            console.error('❌ Cannot reindex: RAG service is not available.');
            return;
        }

        console.log('🔨 Starting full RAG reindex...');
        const startTime = Date.now();
        
        try {
            // Clear existing data before re-indexing
            this.vectorStore.clear();

            // 1. Index Canteens
            await this.indexCanteens();
            
            // 2. Index User Content
            const userDataPath = path.join(process.cwd(), 'data');
            if (fs.existsSync(userDataPath)) {
                const users = fs.readdirSync(userDataPath);
                for (const user of users) {
                    // Skip the chromadb folder itself and hidden files
                    if (user === 'chromadb' || user.startsWith('.')) continue;
                    
                    const userDirPath = path.join(userDataPath, user);
                    if (fs.statSync(userDirPath).isDirectory()) {
                        const contentPath = path.join(userDirPath, 'content.json');
                        if (fs.existsSync(contentPath)) {
                            await this.indexUserContent(contentPath);
                        }
                    }
                }
            }

            const duration = ((Date.now() - startTime) / 1000).toFixed(2);
            console.log(`✨ Full reindex completed in ${duration}s.`);
        } catch (error) {
            console.error('❌ Reindex failed:', error);
        }
    }

    async query(queryText: string, nResults = 5) {
        if (!this.initialized) await this.initialize();
        if (!this.isAvailable || !this.vectorStore) {
            return "Note: Campus database search is currently offline.";
        }

        try {
            const queryEmbedding = await this.getEmbedding(queryText);
            if (!queryEmbedding) return "";

            const documents = await this.vectorStore.query(queryEmbedding, nResults);
            return documents.join('\n\n---\n\n');
        } catch (err) {
            console.error('RAG query failed:', err);
            return "";
        }
    }
}

export const ragService = new RAGService();
