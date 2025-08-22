// utils/filters.js
const parseNumber = (v) => {
  if (v === undefined || v === null || v === "") return undefined;
  const n = Number(v);
  return Number.isNaN(n) ? undefined : n;
};

const parseBool = (v) => {
  if (v === undefined || v === null) return undefined;
  return String(v).toLowerCase() === "true";
};

const parseDateOnly = (s) => {
  if (!s) return null;
  const d = new Date(s);
  return Number.isNaN(d.getTime()) ? null : d;
};

export const buildLeadMongoFilter = (q = {}) => {
  const filter = {};

  // Strings: equals, contains
  ["email", "company", "city"].forEach((f) => {
    if (q[f]) {
      filter[f] = q[f];
    }
    const containsKey = `${f}_contains`;
    if (q[containsKey]) {
      filter[f] = { $regex: q[containsKey], $options: "i" };
    }
  });

  // Enums: equals, in
  ["status", "source"].forEach((f) => {
    if (q[f]) {
      filter[f] = q[f];
    }
    const inKey = `${f}_in`;
    if (q[inKey]) {
      const arr = q[inKey]
        .split(",")
        .map((x) => x.trim())
        .filter(Boolean);
      if (arr.length) {
        filter[f] = { $in: arr };
      }
    }
  });

  // Numbers: equals, gt, lt, between
  ["score", "lead_value"].forEach((f) => {
    const eq = parseNumber(q[f]);
    if (eq !== undefined) {
      filter[f] = eq;
    }

    const gt = parseNumber(q[`${f}_gt`]);
    const lt = parseNumber(q[`${f}_lt`]);
    const between = q[`${f}_between`]
      ? q[`${f}_between`].split(",").map((x) => parseNumber(x.trim()))
      : null;

    if (
      between &&
      between.length === 2 &&
      between.every((n) => n !== undefined)
    ) {
      filter[f] = {
        ...(typeof filter[f] === "object" ? filter[f] : {}),
        $gte: between[0],
        $lte: between[1],
      };
    } else {
      if (gt !== undefined) {
        filter[f] = {
          ...(typeof filter[f] === "object" ? filter[f] : {}),
          $gt: gt,
        };
      }
      if (lt !== undefined) {
        filter[f] = {
          ...(typeof filter[f] === "object" ? filter[f] : {}),
          $lt: lt,
        };
      }
    }
  });

  // Dates: on, before, after, between
  [
    ["created_at", "createdAt"],
    ["last_activity_at", "last_activity_at"],
  ].forEach(([qKey, field]) => {
    const ops = {};

    if (q[`${qKey}_on`]) {
      const d = parseDateOnly(q[`${qKey}_on`]);
      if (d) {
        const start = new Date(d.setHours(0, 0, 0, 0));
        const end = new Date(d.setHours(23, 59, 59, 999));
        ops.$gte = start;
        ops.$lte = end;
      }
    }

    if (q[`${qKey}_after`]) {
      const d = parseDateOnly(q[`${qKey}_after`]);
      if (d) ops.$gte = d;
    }

    if (q[`${qKey}_before`]) {
      const d = parseDateOnly(q[`${qKey}_before`]);
      if (d) ops.$lte = d;
    }

    if (q[`${qKey}_between`]) {
      const [a, b] = q[`${qKey}_between`]
        .split(",")
        .map((s) => parseDateOnly(s.trim()));
      if (a && b) {
        ops.$gte = a;
        ops.$lte = b;
      }
    }

    if (Object.keys(ops).length) {
      filter[field] = ops;
    }
  });

  // Boolean: equals
  if (q.is_qualified !== undefined) {
    const b = parseBool(q.is_qualified);
    if (b !== undefined) {
      filter.is_qualified = b;
    }
  }

  return filter;
};
