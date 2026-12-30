export function toDate(value) {
  if (!value) return null;
  if (value instanceof Date) return value;
  if (typeof value.toDate === "function") return value.toDate();
  if (typeof value === "string" || typeof value === "number") {
    return new Date(value);
  }
  return null;
}

export function serializeDoc(snapshot) {
  if (!snapshot || !snapshot.exists) return null;
  const data = snapshot.data();
  const out = { id: snapshot.id };

  for (const [key, value] of Object.entries(data)) {
    if (value && typeof value.toDate === "function") {
      out[key] = value.toDate();
    } else {
      out[key] = value;
    }
  }

  return out;
}
