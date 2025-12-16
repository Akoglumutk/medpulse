// src/lib/db.ts
import { openDB } from 'idb';

const DB_NAME = 'StudyHubDB';
const STORE_NAME = 'pdfs';

export async function initDB() {
  return openDB(DB_NAME, 1, {
    upgrade(db) {
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME, { keyPath: 'id', autoIncrement: true });
      }
    },
  });
}

// PDF Kaydet
export async function savePDF(file: File) {
  const db = await initDB();
  const fileData = {
    name: file.name,
    data: file, // Binary veri
    date: new Date(),
  };
  return await db.add(STORE_NAME, fileData); // ID döner
}

// Tüm PDF Listesini Getir (Sadece isimler ve ID'ler)
export async function getAllPDFs() {
  const db = await initDB();
  return await db.getAll(STORE_NAME);
}

// Spesifik Bir PDF'i Getir
export async function getPDF(id: number) {
  const db = await initDB();
  return await db.get(STORE_NAME, id);
}