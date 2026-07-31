import { prisma } from "./prisma.js";

function pad(value: number) {
  return String(value).padStart(4, "0");
}

export async function nextCustomerNumber() {
  return `CUS-${pad((await prisma.customer.count()) + 1)}`;
}

export async function nextQuoteNumber() {
  const year = new Date().getFullYear();
  return `Q-${year}-${pad((await prisma.quote.count()) + 1)}`;
}

export async function nextOrderNumber() {
  const year = new Date().getFullYear();
  return `SO-${year}-${pad((await prisma.order.count()) + 1)}`;
}
