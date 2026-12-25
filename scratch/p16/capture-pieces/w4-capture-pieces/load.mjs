for (const p of ["capture","gathering","review","withholding"]) {
  const m = await import(`/home/user/w4-capture-pieces/packages/intake/${p}/contract.ts`);
  const d = Object.values(m).find((v) => v?.scope === "corpus");
  console.log(p, Object.keys(m).length, JSON.stringify(d));
}
