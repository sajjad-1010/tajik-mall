const somoniFormatter = new Intl.NumberFormat("en-US", {
  style: "currency",
  currency: "TJS",
  minimumFractionDigits: 2,
  maximumFractionDigits: 2,
});

export function formatSomoni(value: number) {
  return somoniFormatter.format(value);
}
