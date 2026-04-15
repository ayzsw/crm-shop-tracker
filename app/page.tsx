"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { Wallet, TrendingUp, Calculator, Save, Loader2, Edit2 } from "lucide-react";
import Link from "next/link";

export default function Dashboard() {
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  
  // Состояние формы
  const [form, setForm] = useState({
    yesterday_cash: "",
    cash_evening: "",
    expenses: "",
    mbank: "",
  });

  // Загружаем последнюю запись при открытии
  useEffect(() => {
    async function fetchLastReport() {
      const { data } = await supabase
        .from("reports")
        .select("cash_evening")
        .order("created_at", { ascending: false })
        .limit(1)
        .single();

      if (data) {
        setForm(prev => ({ ...prev, yesterday_cash: data.cash_evening.toString() }));
      }
      setInitialLoading(false);
    }
    fetchLastReport();
  }, []);

  // Расчет прибыли: (Касса вечер + Расходы - Касса вчера) + Мбанк
  const profit = (Number(form.cash_evening) + Number(form.expenses) - Number(form.yesterday_cash)) + Number(form.mbank);

  const handleSave = async () => {
    if (!form.cash_evening) return alert("Введите вечернюю кассу");
    setLoading(true);

    const { error } = await supabase.from("reports").insert([{
      cash_evening: Number(form.cash_evening),
      expenses: Number(form.expenses),
      mbank: Number(form.mbank),
      yesterday_cash: Number(form.yesterday_cash),
      profit: profit
    }]);

    if (error) {
      alert("Ошибка сохранения: " + error.message);
    } else {
      alert("Отчет сохранен!");
      // После сохранения новая "вчерашняя касса" — это текущая вечерняя
      setForm({
        yesterday_cash: form.cash_evening,
        cash_evening: "",
        expenses: "",
        mbank: "",
      });
    }
    setLoading(false);
  };

  if (initialLoading) return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <main className="max-w-md mx-auto p-4 pb-24">
      <header className="mb-8 mt-4">
        <h1 className="text-2xl font-bold text-gray-800">Учет магазина</h1>
        <p className="text-gray-500 text-sm">Введите данные за сегодня</p>
      </header>

      {/* Поле Вчерашняя касса (теперь редактируемое) */}
      <div className="bg-blue-50 border border-blue-100 rounded-2xl p-4 mb-6 shadow-sm">
        <label className="flex items-center gap-2 text-xs font-bold text-blue-600 uppercase mb-2 px-1">
          <Wallet size={14} /> Касса вчера (можно изменить)
        </label>
        <div className="relative">
          <input
            type="number"
            inputMode="decimal"
            className="w-full p-3 bg-white border border-blue-200 rounded-xl text-xl font-bold text-blue-700 outline-none focus:border-blue-500"
            value={form.yesterday_cash}
            onChange={(e) => setForm({...form, yesterday_cash: e.target.value})}
            placeholder="Введите остаток..."
          />
          <div className="absolute right-3 top-1/2 -translate-y-1/2 text-blue-300">
            <Edit2 size={16} />
          </div>
        </div>
      </div>

      {/* Форма ввода */}
      <div className="space-y-4">
        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1 px-1">Касса вечер (наличка)</label>
          <input
            type="number"
            inputMode="decimal"
            className="w-full p-4 bg-white border border-gray-200 rounded-xl text-lg focus:border-blue-500 outline-none transition-all shadow-sm"
            placeholder="0"
            value={form.cash_evening}
            onChange={(e) => setForm({...form, cash_evening: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1 px-1">Расходы (закуп + личные)</label>
          <input
            type="number"
            inputMode="decimal"
            className="w-full p-4 bg-white border border-gray-200 rounded-xl text-lg focus:border-blue-500 outline-none transition-all shadow-sm"
            placeholder="0"
            value={form.expenses}
            onChange={(e) => setForm({...form, expenses: e.target.value})}
          />
        </div>

        <div>
          <label className="block text-xs font-bold text-gray-500 uppercase mb-1 px-1">Мбанк (QR оплаты)</label>
          <input
            type="number"
            inputMode="decimal"
            className="w-full p-4 bg-white border border-gray-200 rounded-xl text-lg focus:border-blue-500 outline-none transition-all shadow-sm"
            placeholder="0"
            value={form.mbank}
            onChange={(e) => setForm({...form, mbank: e.target.value})}
          />
        </div>
      </div>

      {/* Итоговая прибыль */}
      <div className="mt-8 bg-green-50 border border-green-100 rounded-2xl p-6 text-center shadow-sm">
        <div className="text-green-600 text-xs font-bold uppercase tracking-wider mb-1">Чистая прибыль за день</div>
        <div className="text-4xl font-black text-green-700">{profit.toLocaleString()} сом</div>
      </div>

      {/* Кнопка сохранения */}
      <button
        onClick={handleSave}
        disabled={loading}
        className="w-full mt-6 bg-blue-600 hover:bg-blue-700 text-white font-bold py-4 rounded-xl flex items-center justify-center gap-2 shadow-lg shadow-blue-200 transition-all active:scale-95 disabled:opacity-50"
      >
        {loading ? <Loader2 className="animate-spin" /> : <Save size={24} />}
        Сохранить отчет
      </button>

      {/* Навигация */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-xs bg-white/90 backdrop-blur-md border border-gray-200 rounded-full p-2 flex justify-around shadow-2xl">
        <Link href="/" className="bg-blue-600 text-white p-3 rounded-full shadow-lg shadow-blue-200 transition-transform active:scale-90"><Calculator size={24}/></Link>
        <Link href="/history" className="text-gray-400 p-3 rounded-full hover:bg-gray-100 transition-transform active:scale-90"><TrendingUp size={24}/></Link>
      </div>
    </main>
  );
}
