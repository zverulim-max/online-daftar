import { useEffect, useState, useRef } from 'react';
import { Search, User, Check } from 'lucide-react';
import { Customer } from '../../types';
import { useQarz } from '../../store/qarzStore';
import { useLanguage } from '../../hooks/useLanguage';

interface CustomerSelectorProps {
  onSelect: (customer: Customer) => void;
  selectedCustomer?: Customer | null;
}

export function CustomerSelector({
  onSelect,
  selectedCustomer
}: CustomerSelectorProps) {
  const { state } = useQarz();
  const { t } = useLanguage();
  const [isOpen, setIsOpen] = useState(false);
  const [search, setSearch] = useState('');
  const wrapperRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handleClickOutside(event: MouseEvent) {
      if (wrapperRef.current && !wrapperRef.current.contains(event.target as Node)) {
        setIsOpen(false);
      }
    }
    document.addEventListener('mousedown', handleClickOutside);
    return () => document.removeEventListener('mousedown', handleClickOutside);
  }, [wrapperRef]);
  const filteredCustomers = state.customers.filter(
    (c) =>
    c.name.toLowerCase().includes(search.toLowerCase()) ||
    c.phone.includes(search)
  );
  return (
    <div className="relative" ref={wrapperRef}>
      <label className="block text-sm font-medium text-gray-700 dark:text-gray-300 mb-1.5">
        {t('Mijozni tanlang')}
      </label>

      <div
        onClick={() => setIsOpen(!isOpen)}
        className={`
          w-full p-3 rounded-xl border bg-white dark:bg-gray-800 flex items-center justify-between cursor-pointer transition-all
          ${isOpen ? 'ring-2 ring-blue-500 border-blue-500' : 'border-gray-200 dark:border-gray-700 hover:border-gray-300'}
        `}>

        {selectedCustomer ?
        <div className="flex items-center">
            <div className="w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center mr-3 font-bold text-sm">
              {selectedCustomer.name.charAt(0)}
            </div>
            <div>
              <div className="font-medium text-gray-900 dark:text-white">
                {selectedCustomer.name}
              </div>
              <div className="text-xs text-gray-500">
                {selectedCustomer.phone}
              </div>
            </div>
          </div> :

        <span className="text-gray-400">{t('Mijozni qidiring...')}</span>
        }
        <Search size={18} className="text-gray-400" />
      </div>

      {isOpen &&
      <div className="absolute z-50 w-full mt-2 bg-white dark:bg-gray-800 rounded-xl shadow-xl border border-gray-100 dark:border-gray-700 max-h-80 overflow-auto animate-in fade-in zoom-in-95 duration-100">
          <div className="p-2 sticky top-0 bg-white dark:bg-gray-800 border-b border-gray-100 dark:border-gray-700">
            <input
            type="text"
            placeholder={t('Ism yoki telefon raqam...')}
            className="w-full p-2 text-sm bg-gray-50 dark:bg-gray-700 rounded-lg outline-none"
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            autoFocus />

          </div>

          <div className="p-1">
            {filteredCustomers.length > 0 ?
          filteredCustomers.map((customer) =>
          <div
            key={customer.id}
            onClick={() => {
              onSelect(customer);
              setIsOpen(false);
              setSearch('');
            }}
            className="flex items-center p-3 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer group">

                  <div className="w-10 h-10 rounded-full bg-gray-100 dark:bg-gray-600 flex items-center justify-center mr-3 text-gray-600 dark:text-gray-300 group-hover:bg-blue-100 group-hover:text-blue-600 transition-colors">
                    <User size={20} />
                  </div>
                  <div className="flex-1">
                    <div className="font-medium text-gray-900 dark:text-white">
                      {customer.name}
                    </div>
                    <div className="text-xs text-gray-500">
                      {customer.phone}
                    </div>
                  </div>
                  {selectedCustomer?.id === customer.id &&
            <Check size={16} className="text-blue-600" />
            }
                </div>
          ) :

          <div className="p-4 text-center text-gray-500 text-sm">
                {t('Mijoz topilmadi')}
              </div>
          }
          </div>
        </div>
      }
    </div>);

}
