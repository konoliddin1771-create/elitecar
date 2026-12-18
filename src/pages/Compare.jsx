import React from 'react';
import { Link } from 'react-router-dom';
import { Trash2 } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { formatCurrency, formatNumber } from '../utils/formatters';

export default function Compare() {
  const { vehicles, compareIds, toggleCompare } = useApp();
  const cars = vehicles.filter((v) => compareIds.includes(v.id)).slice(0, 3);

  const rows = [
    { label: 'Brand & Model', render: (c) => `${c.brand} ${c.model}` },
    { label: 'Price', render: (c) => formatCurrency(c.price) },
    { label: 'Daily Rental', render: (c) => `${formatCurrency(c.rentalDailyPrice)}/day` },
    { label: 'Year', render: (c) => c.year },
    { label: 'Mileage', render: (c) => `${formatNumber(c.mileage)} mi` },
    { label: 'Fuel Type', render: (c) => c.fuelType },
    { label: 'Transmission', render: (c) => c.transmission },
    { label: 'Horsepower', render: (c) => `${c.horsepower} HP` },
    { label: '0-100 km/h', render: (c) => c.acceleration },
    { label: 'Top Speed', render: (c) => c.topSpeed },
  ];

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6">
      <div className="flex items-center justify-between mb-6">
        <div>
          <h1 className="font-display text-3xl font-bold">Vehicle Comparison</h1>
          <p className="text-sm text-neutral-400">Compare up to 3 vehicles side-by-side.</p>
        </div>
        <Link to="/marketplace" className="btn-gold">Add Vehicles</Link>
      </div>

      {cars.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-neutral-400">No vehicles in comparison list yet.</div>
      ) : (
        <div className="glass-card rounded-2xl overflow-x-auto">
          <table className="w-full text-sm">
            <thead>
              <tr className="border-b border-white/10">
                <th className="p-4 text-left text-neutral-400">Specification</th>
                {cars.map((c) => (
                  <th key={c.id} className="p-4 text-left min-w-[220px]">
                    <img src={c.images?.[0]} alt={c.title} className="h-32 w-full rounded-xl object-cover mb-2" />
                    <div className="flex items-center justify-between gap-2">
                      <Link to={`/vehicles/${c.id}`} className="font-display font-bold hover:text-[#D6B36A]">{c.title}</Link>
                      <button onClick={() => toggleCompare(c.id)} className="text-neutral-400 hover:text-rose-400"><Trash2 className="h-4 w-4" /></button>
                    </div>
                  </th>
                ))}
              </tr>
            </thead>
            <tbody>
              {rows.map((row) => {
                const values = cars.map((c) => row.render(c));
                const allSame = values.every((val) => val === values[0]);
                return (
                  <tr key={row.label} className="border-b border-white/5">
                    <td className="p-4 font-medium text-neutral-400">{row.label}</td>
                    {cars.map((c) => (
                      <td key={c.id} className={`p-4 font-semibold ${!allSame ? 'text-[#E8CC8F]' : ''}`}>
                        {row.render(c)}
                      </td>
                    ))}
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      )}
    </div>
  );
}
