"use client";
import { useState, useEffect } from "react";
import { supabase } from "@/lib/supabase";
import { TrendingUp, Calculator, Calendar, Loader2, Trash2 } from "lucide-react";
import Link from "next/link";

export default function History() {
  const [reports, setReports] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  const fetchReports = async () => {
    const { data } = await supabase
      .from("reports")
      .select("*")
      .order("created_at", { ascending: false });
    
    if (data) setReports(data);
    setLoading(false);
  };

  useEffect(() => {
    fetchReports();
  }, []);

  // Функция удаления записи
  const handleDelete = async (id: number) => {
    const isConfirmed = confirm("Вы действительно хотите удалить эту запись?");
    if (!isConfirmed) return;

    const { error } = await supabase
      .from("reports")
      .delete()
      .eq("id", id);

    if (error) {
      alert("Ошибка при удалении: " + error.message);
    } else {
      // Обновляем список локально, чтобы не перезагружать всю страницу
      setReports(reports.filter(report => report.id !== id));
    }
  };

  // Расчет итогов месяца
  const currentMonth = new Date().getMonth();
  const currentYear = new Date().getFullYear();

  const monthlyStats = reports.reduce((acc, report) => {
    const reportDate = new Date(report.created_at);
    if (reportDate.getMonth() === currentMonth && reportDate.getFullYear() === currentYear) {
      acc.profit += Number(report.profit);
      acc.expenses += Number(report.expenses);
    }
    return acc;
  }, { profit: 0, expenses: 0 });

  if (loading) return (
    <div className="flex h-screen items-center justify-center bg-gray-50">
      <Loader2 className="animate-spin text-blue-600" size={40} />
    </div>
  );

  return (
    <main className="max-w-md mx-auto p-4 pb-24">
      <header className="mb-6 mt-4 flex items-center justify-between">
        <h1 className="text-2xl font-bold text-gray-800">История</h1>
        <div className="bg-white border border-gray-200 px-3 py-1 rounded-full text-sm text-gray-600 flex items-center gap-1 shadow-sm uppercase font-bold text-[10px]">
          <Calendar size={14} className="text-blue-500" />
          {new Date().toLocaleString('ru-RU', { month: 'long' })}
        </div>
      </header>

      {/* Итоги месяца */}
      <div className="grid grid-cols-2 gap-4 mb-8">
        <div className="bg-gradient-to-br from-green-500 to-green-600 p-4 rounded-2xl text-white shadow-lg shadow-green-100">
          <div className="text-[10px] uppercase font-bold opacity-80 mb-1">Прибыль (мес)</div>
          <div className="text-xl font-black">{monthlyStats.profit.toLocaleString()} сом</div>
        </div>
        <div className="bg-gradient-to-br from-orange-500 to-orange-600 p-4 rounded-2xl text-white shadow-lg shadow-orange-100">
          <div className="text-[10px] uppercase font-bold opacity-80 mb-1">Расходы (мес)</div>
          <div className="text-xl font-black">{monthlyStats.expenses.toLocaleString()} сом</div>
        </div>
      </div>

      {/* Список записей */}
      <div className="space-y-3">
        {reports.length === 0 ? (
          <div className="text-center py-10 text-gray-400 italic">Записей пока нет</div>
        ) : (
          reports.map((report) => (
            <div key={report.id} className="bg-white border border-gray-100 rounded-2xl p-4 flex justify-between items-center shadow-sm relative group">
              <div className="flex-1">
                <div className="text-xs font-bold text-blue-500 mb-1">
                  {new Date(report.created_at).toLocaleDateString('ru-RU', { day: 'numeric', month: 'short' })}
                </div>
                <div className="text-xl font-black text-gray-800">+{Number(report.profit).toLocaleString()} сом</div>
                <div className="flex gap-2 mt-1">
                  <div className="text-[10px] bg-gray-50 px-2 py-0.5 rounded text-gray-500 font-medium border border-gray-100">Нал: {Number(report.cash_evening).toLocaleString()}</div>
                  <div className="text-[10px] bg-gray-50 px-2 py-0.5 rounded text-gray-500 font-medium border border-gray-100">Мбанк: {Number(report.mbank).toLocaleString()}</div>
                </div>
              </div>
              
              {/* Кнопка удаления */}
              <button 
                onClick={() => handleDelete(report.id)}
                className="ml-4 p-3 text-gray-300 hover:text-red-500 active:text-red-600 transition-colors"
              >
                <Trash2 size={20} />
              </button>
            </div>
          ))
        )}
      </div>

      {/* Навигация */}
      <div className="fixed bottom-6 left-1/2 -translate-x-1/2 w-[90%] max-w-xs bg-white/90 backdrop-blur-md border border-gray-200 rounded-full p-2 flex justify-around shadow-2xl">
        <Link href="/" className="text-gray-400 p-3 rounded-full hover:bg-gray-100 transition-transform active:scale-90"><Calculator size={24}/></Link>
        <Link href="/history" className="bg-blue-600 text-white p-3 rounded-full shadow-lg shadow-blue-200 transition-transform active:scale-90"><TrendingUp size={24}/></Link>
      </div>
    </main>
  );
}
