import React from "react";
import { View, Text, StyleSheet, TouchableOpacity } from "react-native";
import { Task } from "../storage/taskStorage";
import { colorOfName } from "../constants/categories";
import { colorOfPriority } from "../constants/priorities";

type Props = {
  task: Task;
  categories: { key: string; color: string }[];
  onToggle: (task: Task) => void;
  onDelete: (task: Task) => void;
};

export default function TaskItem({ task, categories, onToggle, onDelete }: Props) {
  const isDone = task.status === "done";
  const catColor = colorOfName(task.category ?? "Umum", categories);
  const prioColor = colorOfPriority(task.priority);

  // deadline reminder
  let deadlineText = "";
  if (task.deadline) {
    const today = new Date();
    const due = new Date(task.deadline);
    const diff = Math.ceil((due.getTime() - today.getTime()) / 86400000);
    deadlineText = diff < 0 ? "Overdue" : `Sisa ${diff} hari`;
  }

  return (
    <View style={[styles.card, { backgroundColor: prioColor }]}>
      <TouchableOpacity style={{ flex: 1 }} onPress={() => onToggle(task)}>
        <Text style={[styles.title, isDone && styles.strike]}>{task.title}</Text>
        {deadlineText ? (
          <Text style={[styles.deadline, deadlineText === "Overdue" && { color: "#dc2626" }]}>
            {deadlineText}
          </Text>
        ) : null}
        {task.description ? <Text style={styles.desc}>{task.description}</Text> : null}

        <View style={styles.badges}>
          <View style={[styles.badge, { borderColor: catColor }]}>
            <Text style={[styles.badgeText, { color: catColor }]}>
              {task.category ?? "Umum"}
            </Text>
          </View>
          <View style={[styles.badge, { borderColor: "#475569" }]}>
            <Text style={styles.badgeText}>{task.priority ?? "Low"}</Text>
          </View>
        </View>
      </TouchableOpacity>

      <TouchableOpacity onPress={() => onDelete(task)}>
        <Text style={{ fontSize: 20 }}>🗑</Text>
      </TouchableOpacity>
    </View>
  );
}

const styles = StyleSheet.create({
  card: {
    padding: 14,
    borderRadius: 12,
    marginBottom: 12,
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
  },
  title: { fontSize: 16, fontWeight: "700", marginBottom: 4, color: "#0f172a" },
  strike: { textDecorationLine: "line-through", color: "#64748b" },
  deadline: { fontSize: 12, marginBottom: 4, color: "#334155" },
  desc: { color: "#475569" },
  badges: { flexDirection: "row", gap: 8, marginTop: 6 },
  badge: {
    alignSelf: "flex-start",
    paddingVertical: 4,
    paddingHorizontal: 10,
    borderRadius: 999,
    borderWidth: 1,
  },
  badgeText: { fontSize: 12, fontWeight: "700" },
});
