import { useEffect, useMemo, useState } from "react";
import {
  SafeAreaView,
  Text,
  SectionList,
  View,
  StyleSheet,
  Button,
  Alert,
} from "react-native";
import TaskItem from "../../src/components/TaskItem";
import { loadTasks, saveTasks, Task } from "../../src/storage/taskStorage";
import { loadCategories, saveCategories } from "../../src/storage/categoryStorage";
import { pickColor } from "../../src/constants/categories";
import { weightOfPriority } from "../../src/constants/priorities";

export default function Home() {
  const [tasks, setTasks] = useState<Task[]>([]);
  const [categories, setCategories] = useState<{ key: string; color: string }[]>([]);

  const [statusFilter, setStatusFilter] = useState("all");
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [priorityFilter, setPriorityFilter] = useState("all");

  const [showCatModal, setShowCatModal] = useState(false);

  useEffect(() => {
    (async () => {
      setTasks(await loadTasks());
      setCategories(await loadCategories());
    })();
  }, []);

  const handleToggle = async (task: Task) => {
    const updated = tasks.map((t) =>
      t.id === task.id ? { ...t, status: t.status === "done" ? "pending" : "done" } : t
    );
    setTasks(updated);
    await saveTasks(updated);
  };

  const handleDelete = async (task: Task) => {
    Alert.alert("Konfirmasi", "Hapus tugas ini?", [
      { text: "Batal" },
      {
        text: "Ya",
        onPress: async () => {
          const updated = tasks.filter((t) => t.id !== task.id);
          setTasks(updated);
          await saveTasks(updated);
        },
      },
    ]);
  };

  const doneCount = useMemo(() => tasks.filter((t) => t.status === "done").length, [tasks]);

  const today = useMemo(() => new Date().toISOString().slice(0, 10), []);
  const overdueCount = useMemo(
    () => tasks.filter((t) => t.deadline && t.deadline < today && t.status !== "done").length,
    [tasks, today]
  );

  // FILTER
  const filteredTasks = useMemo(() => {
    return tasks.filter((t) => {
      const byStatus =
        statusFilter === "all" ||
        (statusFilter === "todo" ? t.status !== "done" : t.status === "done");

      const byCategory =
        categoryFilter === "all" || (t.category ?? "Umum") === categoryFilter;

      const byPriority =
        priorityFilter === "all" || (t.priority ?? "Low") === priorityFilter;

      return byStatus && byCategory && byPriority;
    });
  }, [tasks, statusFilter, categoryFilter, priorityFilter]);

  // SORT
  const sorted = useMemo(() => {
    return [...filteredTasks].sort((a, b) => {
      const wa = weightOfPriority(a.priority);
      const wb = weightOfPriority(b.priority);
      if (wa !== wb) return wb - wa;
      if (!a.deadline && !b.deadline) return 0;
      if (!a.deadline) return 1;
      if (!b.deadline) return -1;
      return new Date(a.deadline!).getTime() - new Date(b.deadline!).getTime();
    });
  }, [filteredTasks]);

  // GROUP by category
  const sections = useMemo(() => {
    const map: Record<string, Task[]> = {};
    sorted.forEach((task) => {
      const key = task.category ?? "Umum";
      map[key] = map[key] ? [...map[key], task] : [task];
    });
    return Object.keys(map).map((k) => ({ title: k, data: map[k] }));
  }, [sorted]);

  const handleClearDone = () => {
    if (!doneCount) {
      Alert.alert("Info", "Tidak ada tugas selesai");
      return;
    }
    Alert.alert("Hapus", `Hapus ${doneCount} tugas selesai?`, [
      { text: "Batal" },
      {
        text: "Ya",
        style: "destructive",
        onPress: async () => {
          const kept = tasks.filter((t) => t.status !== "done");
          setTasks(kept);
          await saveTasks(kept);
        },
      },
    ]);
  };

  const handleClearAll = () => {
    if (!tasks.length) {
      Alert.alert("Info", "Daftar tugas kosong.");
      return;
    }
    Alert.alert("Konfirmasi", "Hapus semua tugas?", [
      { text: "Batal" },
      {
        text: "Ya",
        onPress: async () => {
          setTasks([]);
          await clearTasks();
        },
      },
    ]);
  };

  const handleSubmitCategory = async (cat: { key: string; color?: string }) => {
    if (categories.some((c) => c.key.toLowerCase() === cat.key.toLowerCase())) {
      Alert.alert("Info", "Kategori sudah ada.");
      setShowCatModal(false);
      return;
    }
    const next = [...categories, { key: cat.key, color: cat.color ?? pickColor(categories.length) }];
    setCategories(next);
    await saveCategories(next);
    setCategoryFilter(cat.key);
    setShowCatModal(false);
  };

  return (
    <SafeAreaView style={styles.container}>
      <Text style={styles.header}>TaskMate</Text>

      <View style={{ paddingHorizontal: 16, gap: 12 }}>
        <FilterToolbarFancy
          categories={categories}
          categoryFilter={categoryFilter}
          setCategoryFilter={setCategoryFilter}
          statusFilter={statusFilter}
          setStatusFilter={setStatusFilter}
          priorityFilter={priorityFilter}
          setPriorityFilter={setPriorityFilter}
        />

        <View style={styles.toolbar}>
          <Text style={styles.toolbarText}>Done: {doneCount} / {tasks.length}</Text>
          <Text style={[styles.toolbarText, { color: overdueCount ? "#dc2626" : "#334155" }]}>
            Overdue: {overdueCount}
          </Text>
          <View style={{ flexDirection: "row", gap: 8 }}>
            <Button title="Clear Done" onPress={handleClearDone} disabled={!doneCount} />
            <Button title="Clear All" onPress={handleClearAll} />
          </View>
        </View>
      </View>

      <SectionList
        sections={sections}
        keyExtractor={(item) => item.id}
        renderSectionHeader={({ section }) => (
          <Text style={styles.sectionHeader}>{section.title}</Text>
        )}
        renderItem={({ item }) => (
          <TaskItem task={item} categories={categories} onToggle={handleToggle} onDelete={handleDelete} />
        )}
        contentContainerStyle={{ padding: 16 }}
        ListEmptyComponent={<Text style={{ textAlign: "center" }}>Tidak ada tugas</Text>}
      />

      <AddCategoryModal
        visible={showCatModal}
        onClose={() => setShowCatModal(false)}
        onSubmit={handleSubmitCategory}
        suggestedColor={pickColor(categories.length)}
      />
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  container: { flex: 1, backgroundColor: "#f8fafc" },
  header: { fontSize: 22, fontWeight: "700", padding: 16 },
  sectionHeader: { fontSize: 16, fontWeight: "700", marginVertical: 6 },
  toolbar: {
    backgroundColor: "#fff",
    borderRadius: 12,
    borderWidth: 1,
    borderColor: "#e2e8f0",
    paddingVertical: 8,
    paddingHorizontal: 12,
    gap: 6,
  },
  toolbarText: { fontWeight: "600", color: "#334155" },
});
