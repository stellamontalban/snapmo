export function getPrintDevelopment(ready: boolean, index: number) {
  return {
    className: ready ? "" : "animate-print-develop",
    animationDelay: ready ? undefined : `${0.4 + index * 0.25}s`,
  };
}
