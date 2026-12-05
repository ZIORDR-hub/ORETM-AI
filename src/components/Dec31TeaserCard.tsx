import { Calendar, CheckSquare, Construction, Layers, Server, Star } from 'lucide-react';

export function Dec31TeaserCard() {
  const upcomingModules = [
    {
      title: 'Дорожка Серверов',
      subtitle: 'Уровни серверов, общие бонусы и сезонные рейтинги сообществ',
      icon: Server,
      accent: '#0284C7',
    },
    {
      title: 'Система Опыта (XP)',
      subtitle: 'Прокачка уровня профиля за чаты, генерации и мини-игры',
      icon: Star,
      accent: '#F59E0B',
    },
    {
      title: 'Обычные задания',
      subtitle: 'Ежедневные и еженедельные цели вне сезонных ивентов',
      icon: CheckSquare,
      accent: '#10B981',
    },
  ];

  return (
    <section className="relative overflow-hidden rounded-[26px] bg-white dark:bg-[#1A1C24] border border-amber-500/30 p-5 shadow-xs space-y-4">
      {/* Subtle Material You construction barrier ribbon */}
      <div
        aria-hidden="true"
        className="h-2 -mx-5 -mt-5 mb-2 opacity-80"
        style={{
          backgroundImage:
            'repeating-linear-gradient(-45deg, #F59E0B 0px, #F59E0B 12px, #1E293B 12px, #1E293B 24px)',
        }}
      />

      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-3 min-w-0">
          <span className="w-12 h-12 rounded-2xl bg-amber-500/14 border border-amber-500/30 text-amber-600 dark:text-amber-400 flex items-center justify-center shrink-0">
            <Construction className="w-6 h-6" />
          </span>
          <div className="min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <h3 className="font-display text-sm sm:text-base font-bold text-[#111318] dark:text-[#F0F2F8]">
                Крупный релиз 31 декабря — В разработке
              </h3>
              <span className="px-2.5 py-0.5 rounded-full bg-amber-500/15 text-amber-700 dark:text-amber-300 text-[10.5px] font-bold inline-flex items-center gap-1">
                <Calendar className="w-3 h-3" />
                <span>31.12</span>
              </span>
            </div>
            <p className="text-xs text-[#5A5F72] dark:text-[#9FA4B5] mt-0.5">
              Стройплощадка ZIORDR Studio готовит три новых постоянных системы прогрессии
            </p>
          </div>
        </div>

        <span className="px-3 py-1 rounded-full bg-[#EEF2FA] dark:bg-[#252836] text-[11px] font-bold text-[#5A5F72] dark:text-[#9FA4B5] inline-flex items-center gap-1.5 shrink-0">
          <Layers className="w-3.5 h-3.5 text-amber-500" />
          <span>Скоро открытие</span>
        </span>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-2.5">
        {upcomingModules.map((mod) => {
          const Icon = mod.icon;
          return (
            <div
              key={mod.title}
              className="rounded-2xl bg-[#F4F7FC] dark:bg-[#222634] border border-black/[0.05] dark:border-white/[0.06] p-3.5 flex items-start gap-3"
            >
              <span
                style={{ backgroundColor: `${mod.accent}1E`, color: mod.accent }}
                className="w-10 h-10 rounded-xl flex items-center justify-center shrink-0"
              >
                <Icon className="w-5 h-5" />
              </span>
              <div className="min-w-0">
                <div className="text-xs font-bold text-[#111318] dark:text-[#F0F2F8]">
                  {mod.title}
                </div>
                <div className="text-[11px] text-[#5A5F72] dark:text-[#9FA4B5] leading-snug mt-0.5">
                  {mod.subtitle}
                </div>
              </div>
            </div>
          );
        })}
      </div>
    </section>
  );
}
