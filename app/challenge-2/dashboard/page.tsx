"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";

type Transaction = {
  id: number;
  date: string;
  amount: number;
  status: string;
};

export default function Dashboard() {
  const router = useRouter();
  const [transactions, setTransactions] = useState<Transaction[]>([]);

  useEffect(() => {
    const session = localStorage.getItem("session");
    if (!session) {
      router.push("/challenge-2/username");
      return;
    }

    fetch("/api/transaction-history")
      .then((res) => res.json())
      .then((data: Transaction[]) => setTransactions(data))
      .catch((err) => console.error("Error fetching transactions:", err));
  }, [router]);

  return (
    <div className="h-screen flex flex-col items-center justify-start bg-gray-50 p-10">
      <h1 className="text-3xl font-bold mb-6">📊 Transaction History</h1>

      <table className="min-w-[600px] bg-white border border-gray-200 shadow-md rounded-lg">
        <thead>
          <tr className="bg-gray-100">
            <th className="py-2 px-4 border-b">ID</th>
            <th className="py-2 px-4 border-b">Date</th>
            <th className="py-2 px-4 border-b">Amount ($)</th>
            <th className="py-2 px-4 border-b">Status</th>
          </tr>
        </thead>
        <tbody>
          {transactions.length > 0 ? (
            transactions.map((txn) => (
              <tr key={txn.id} className="text-center hover:bg-gray-50">
                <td className="py-2 px-4 border-b">{txn.id}</td>
                <td className="py-2 px-4 border-b">{txn.date}</td>
                <td className="py-2 px-4 border-b">{txn.amount}</td>
                <td
                  className={`py-2 px-4 border-b font-semibold ${
                    txn.status === "Completed"
                      ? "text-green-600"
                      : txn.status === "Pending"
                      ? "text-yellow-600"
                      : "text-red-600"
                  }`}
                >
                  {txn.status}
                </td>
              </tr>
            ))
          ) : (
            <tr>
              <td colSpan={4} className="py-4 text-gray-500">
                Loading...
              </td>
            </tr>
          )}
        </tbody>
      </table>
    </div>
  );
}
