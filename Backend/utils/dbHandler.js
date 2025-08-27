import fs from "fs/promises";
import path from "path";
import {fileURLToPath} from "url";

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const dbPath = path.join(__dirname, "..", "database.json");

export const readDB = async () => {
    try {
        const data = await fs.readFile(dbPath, "utf8");
        return JSON.parse(data);
    } catch (err) {
        console.error("Error reading database:", err);
        return {users: [], orders: [], products: []};
    }
};

export const writeDB = async (data) => {
    try {
        // Ghi JSON với format dễ đọc
        await fs.writeFile(dbPath, JSON.stringify(data, null, 2));
        return true;
    } catch (err) {
        console.error("Error writing database:", err);
        throw new Error("Failed to write database");
    }
};
