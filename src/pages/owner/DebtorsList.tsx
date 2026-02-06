import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, AlertTriangle } from 'lucide-react';
import { Input } from '../../components/ui/Input';
import { Badge } from '../../components/ui/Badge';
import { formatCurrency } from '../../utils/formatCurrency';
import { useQarz } from '../../store/qarzStore';
import { formatDate } from '../../utils/formatDate';
import { useLanguage } from '../../hooks/useLanguage';

export function DebtorsList() {
  const { state } = useQarz();
  const navigate = useNavigate();
  const { t } = useLanguage();
  const [search, setSearch] = useState('');
  const [sort, setSort] = useState<'amount' | 'date'>('amount');

  const debtors = state.customers
    .filter((c) => c.totalDebt > 0)
    .map((c) => {
      const risk = c.totalDebt >= 1000000 ? 'high' : c.totalDebt >= 300000 ? 'medium' : 'low';
      return {
        id: c.id,
        name: c.name,
        phone: c.phone,
        debt: c.totalDebt,
        lastDate: c.lastPurchaseDate,
        risk
      };
    });

  const sorted = [...debtors].sort((a, b) => {
    if (sort === 'amount') return b.debt - a.debt;
    return new Date(b.lastDate).getTime() - new Date(a.lastDate).getTime();
  });

  const filtered = sorted.filter(
    (d) => d.name.toLowerCase().includes(search.toLowerCase()) || d.phone.includes(search)
  );
  return (
    <div className="space-y-6">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-gray-900 dark:text-white">
          {t("Qarzdorlar Ro'yxati")}
        </h1>
        <div className="flex items-center space-x-2">
          <span className="text-sm text-gray-500">{t('Saralash:')}</span>
          <select
            className="bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-lg text-sm p-2 outline-none focus:ring-2 focus:ring-blue-500"
            value={sort}
            onChange={(e) => setSort(e.target.value as any)}>

            <option value="amount">{t("Qarz miqdori bo'yicha")}</option>
            <option value="date">{t("Sana bo'yicha")}</option>
          </select>
        </div>
      </div>

      <Input
        placeholder={t('Qidirish...')}
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        icon={<Search size={20} />} />


      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-200 dark:border-gray-700 overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-gray-50 dark:bg-gray-700/50 text-gray-500 dark:text-gray-400">
              <tr>
                <th className="px-6 py-4 font-medium">{t('Mijoz')}</th>
                <th className="px-6 py-4 font-medium">{t('Telefon')}</th>
                <th className="px-6 py-4 font-medium text-right">
                  {t('Qarz Miqdori')}
                </th>
                <th className="px-6 py-4 font-medium text-right">
                  {t('Oxirgi Sana')}
                </th>
                <th className="px-6 py-4 font-medium text-center">{t('Holat')}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-gray-100 dark:divide-gray-700">
              {filtered.map((debtor) =>
              <tr
                key={debtor.id}
                onClick={() => navigate(`/customer/${debtor.id}`)}
                className="hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors cursor-pointer">

                  <td className="px-6 py-4 font-medium text-gray-900 dark:text-white">
                    {debtor.name}
                  </td>
                  <td className="px-6 py-4 text-gray-500">{debtor.phone}</td>
                  <td className="px-6 py-4 text-right font-bold text-gray-900 dark:text-white">
                    {formatCurrency(debtor.debt)}
                  </td>
                  <td className="px-6 py-4 text-right text-gray-500">
                    {formatDate(debtor.lastDate)}
                  </td>
                  <td className="px-6 py-4 text-center">
                    {debtor.risk === 'high' ?
                  <Badge
                    variant="danger"
                    className="inline-flex items-center">

                        <AlertTriangle size={12} className="mr-1" />
                        {t('Xavfli')}
                      </Badge> :
                  debtor.risk === 'medium' ?
                  <Badge variant="warning">{t("O'rta")}</Badge> :

                  <Badge variant="success">{t('Yaxshi')}</Badge>
                  }
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      </div>
    </div>);

}
