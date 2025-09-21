import { useEffect, useState } from "react";
import {
  View,
  Text,
  TextInput,
  Button,
  StyleSheet,
  Alert,
} from "react-native";
import { useRouter } from "expo-router";
import { v4 as uuidv4 } from "uuid";
import { loadTasks, saveTasks, Task } from "../src/storage/taskStorage";
import { loadCategories, saveCategories } from "../src/storage/categoryStorage";
import { PRIORITIES } from "../src/constants/priorities";
import AddCategoryModal from "../src/components/AddCategoryModal";
import { pickColor } from "../src/constants/categories";
import { Picker } from "@react-native-picker/picker";

export default function Add() {
  const router = useRouter();
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  const [deadline, setDeadline] = useState("");
  const [priority, setPriority] = useState<"Low" | "Medium" | "High">("Low");

  const [categories, setCategories] = useState<{ key: string; color: string }[]>([]);
  const [category, setCategory] = useState("Umum");
  const [showCatModal, setShowCatModal] = useState(false);

  useEffect(() => {
    (async () => setCategories(await loadCategories()))();
  }, []);

  const handleAdd = async () => {
    if (!title.trim()) {
      Alert.alert("Error", "Judul wajib diisi!");
      return;
    }

    const tasks = await loadTasks();
    const newTask: Task = {
      id: uuidv4(),
      title,
      description: desc,
      deadline: deadline || undefined,
      category,
      priority,
      status: "pending",
    };
    await saveTasks([...tasks, newTask]);

    setTitle("");
    setDesc("");
    setDeadline("");
    setCategory("Umum");
    setPriority("Low");
    router.replace("/");
  };

  const handleSubmitCategory = async ({ key, color }: { key: string; color?: string }) => {
    if (categories.some((c) => c.key.toLowerCase() === key.toLowerCase())) {
      Alert.alert("Info", "Kategori sudah ada.");
      setShowCatModal(false);
      return;
    }
    const next = [...categories, { key, color: color ?? pickColor(categories.length) }];
    setCategories(next);
    await saveCategories(next);
    setCategory(key);
    setShowCatModal(false);
  };

  return (
    <View style={styles.container}>
      <Text style={styles.title}>Tambah Tugas</Text>

      <Text style={styles.label}>Judul</Text>
      <TextInput
        style={styles.input}
        value={title}
        onChangeText={setTitle}
        placeholder="Contoh: Tugas Mobile"
      />

      <Text style={styles.label}>Deskripsi</Text>
      <TextInput
        style={[styles.input, styles.textArea]}
        value={desc}
        onChangeText={setDesc}
        placeholder="Deskripsi singkat"
        multiline
      />

      <Text style={styles.label}>Deadline (YYYY-MM-DD)</Text>
      <TextInput
        style={styles.input}
        value={deadline}
        onChangeText={setDeadline}
        placeholder="2025-09-30"
      />

      <Text style={styles.label}>Kategori</Text>
      <View style={styles.pickerWrap}>
        <Picker
          selectedValue={category}
          onValueChange={(val) => {
            if (val === "__ADD__") {
              setShowCatModal(true);
              return;
            }
            setCategory(val);
          }}
        >
          {categories.map((c) => (
            <Picker.Item key={c.key} label={c.key} value={c.key} />
          ))}
          <Picker.Item label="＋ Tambah kategori…" value="__ADD__" />
        </Picker>
      </View>

      <Text style={styles.label}>Prioritas</Text>
      <View style={styles.pickerWrap}>
        <Picker selectedValue={priority} onValueChange={(v) => setPriority(v)}>
          {PRIORITIES.map((p) => (
            <Picker.Item key={p} label={p} value={p} />
          ))}
        </Picker>
      </View>

      <Button title="Simpan Tugas" onPress={handleAdd} />

      <AddCategoryModal
        visible={showCatModal}
        onClose={() => setShowCatModal(false)}
        onSubmit={handleSubmitCategory}
        suggestedColor={pickColor(categories.length)}
      />
    </View>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, padding: 20, backgroundColor: "#fff" },
  title: { fontSize: 18, fontWeight: "700", marginBottom: 12 },
  label: { marginTop: 12, fontWeight: "600" },
  input: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    padding: 10,
    marginTop: 6,
  },
  textArea: { height: 80, textAlignVertical: "top" },
  pickerWrap: {
    borderWidth: 1,
    borderColor: "#cbd5e1",
    borderRadius: 8,
    marginTop: 6,
    backgroundColor: "#fff",
  },
});
