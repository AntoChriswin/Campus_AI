import fs from 'fs';
import path from 'path';

/**
 * Stores user post content in a local JSON file.
 * Structure: backend/data/<username>/content.json
 */
export const storeUserContent = async (username: string, postData: any) => {
    try {
        // Sanitize username for folder name
        const folderName = username.replace(/[^a-z0-9]/gi, '_').toLowerCase();
        const userDirPath = path.join(process.cwd(), 'data', folderName);
        const filePath = path.join(userDirPath, 'content.json');

        // Create directory if it doesn't exist
        if (!fs.existsSync(userDirPath)) {
            fs.mkdirSync(userDirPath, { recursive: true });
        }

        let existingContent: any[] = [];
        if (fs.existsSync(filePath)) {
            const fileData = fs.readFileSync(filePath, 'utf-8');
            try {
                existingContent = JSON.parse(fileData);
            } catch (e) {
                console.error('Failed to parse existing JSON file', e);
                existingContent = [];
            }
        }

        // Prepare new content with post date
        const newEntry = {
            id: postData.id,
            title: postData.title,
            type: postData.type,
            content: postData.content,
            imageUrl: postData.imageUrl,
            tags: postData.tags,
            postedAt: postData.createdAt || new Date().toISOString(),
            recordedAt: new Date().toISOString()
        };

        existingContent.push(newEntry);

        // Write back to file
        fs.writeFileSync(filePath, JSON.stringify(existingContent, null, 2), 'utf-8');
        
        console.log(`Successfully stored post for ${username} in ${filePath}`);
    } catch (err) {
        console.error('Error storing user content to filesystem', err);
    }
};
