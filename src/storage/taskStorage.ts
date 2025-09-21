// src/storage/taskStorage.ts
import AsyncStorage from '@react-native-async-storage/async-storage';

// Definisi tipe data untuk Task agar lebih aman (type safety)
export type Task = {
  id: string; // Menggunakan string untuk UUID
  title: string;
  description?: string; // Deskripsi opsional
  category: string;
  deadline: string;
  status: 'pending' | 'done';
};

const STORAGE_KEY = 'TASKMATE_TASKS';

/**
 * Menyimpan array tugas ke AsyncStorage.
 * @param tasks Array tugas yang akan disimpan.
 */
export async function saveTasks(tasks: Task[]): Promise<void> {
  try {
    const jsonValue = JSON.stringify(tasks);
    await AsyncStorage.setItem(STORAGE_KEY, jsonValue);
  } catch (e) {
    console.error('Gagal menyimpan:', e);
  }
}

/**
 * Membaca array tugas dari AsyncStorage.
 * @returns Promise yang berisi array tugas atau array kosong jika tidak ada data.
 */
export async function loadTasks(): Promise<Task[]> {
  try {
    const jsonValue = await AsyncStorage.getItem(STORAGE_KEY);
    return jsonValue != null ? JSON.parse(jsonValue) : [];
  } catch (e) {
    console.error('Gagal membaca:', e);
    return [];
  }
}