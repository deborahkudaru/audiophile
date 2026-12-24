"use node";
import nodemailer from "nodemailer";
import { v } from "convex/values";
import { internal } from "./_generated/api";
import { internalAction } from "./_generated/server";

/**
 * Emails the buyer about an order that has been saved. Internal, so only createOrder can start it.
 * It repeats nothing the buyer typed: the address could belong to someone else, and a name or
 * address in the message would let a stranger write to them from this account.
 */
export const sendConfirmation = internalAction({
  args: { orderId: v.id("orders") },
  handler: async (ctx, { orderId }) => {
    const { EMAIL_USER: user, EMAIL_PASS: pass } = process.env;
    if (!user || !pass) {
      console.error("No confirmation sent: set EMAIL_USER and EMAIL_PASS in the Convex dashboard");
      return;
    }
    const order = await ctx.runQuery(internal.orders.getOrderById, { id: orderId });
    if (!order) return;

    const lines = order.items.map((i) => `<li>${i.name} — ${i.quantity} × $${i.price.toFixed(2)}</li>`);
    await nodemailer.createTransport({ service: "gmail", auth: { user, pass } }).sendMail({
      from: `"Audiophile" <${user}>`,
      to: { name: "", address: order.customer.email },
      subject: "Order Confirmation",
      html: `
        <div style="font-family:sans-serif;line-height:1.6;color:#333;">
          <h2>Thanks for your order! 🎉</h2>
          <p>Order ID: <strong>${orderId}</strong></p>
          <h3>Items:</h3>
          <ul>${lines.join("")}</ul>
          <p><strong>Grand Total:</strong> $${order.totals.grandTotal.toFixed(2)}</p>
          <p>Thanks again,<br/>The Audiophile Team 🎧</p>
        </div>`,
    });
  },
});
