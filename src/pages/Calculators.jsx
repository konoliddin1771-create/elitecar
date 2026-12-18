import React, { useState } from 'react';
import { calculateLoan, calculateOwnership, calculateRentalCost, formatCurrency } from '../utils/formatters';

export default function Calculators() {
  const [price, setPrice] = useState(318000);
  const [downPayment, setDownPayment] = useState(68000);
  const [annualRate, setAnnualRate] = useState(5.9);
  const [years, setYears] = useState(5);

  const [dailyRate, setDailyRate] = useState(1250);
  const [days, setDays] = useState(7);
  const [addons, setAddons] = useState(450);
  const [discountPct, setDiscountPct] = useState(10);

  const [annualMiles, setAnnualMiles] = useState(12000);
  const [mpg, setMpg] = useState(16);
  const [insurance, setInsurance] = useState(380);
  const [maintenance, setMaintenance] = useState(3200);

  const loan = calculateLoan({ price, downPayment, annualRate, years });
  const rental = calculateRentalCost({ dailyRate, days, addonsTotal: addons, discountPercent: discountPct });
  const ownership = calculateOwnership({ annualMiles, mpg, monthlyInsurance: insurance, annualMaintenance: maintenance });

  return (
    <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 space-y-8">
      <div>
        <h1 className="font-display text-3xl sm:text-4xl font-bold">Smart Financial Calculators</h1>
        <p className="text-sm text-neutral-400 mt-1">Instant amortization, rental pricing, and total ownership projections.</p>
      </div>

      <div className="grid gap-6 lg:grid-cols-3">
        {/* Loan */}
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#D6B36A]">A. Car Loan Calculator</h2>
          <label className="block text-xs text-neutral-400">Vehicle Price ($)<input type="number" value={price} onChange={(e) => setPrice(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Initial Payment ($)<input type="number" value={downPayment} onChange={(e) => setDownPayment(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Annual Interest Rate (%)<input type="number" step="0.1" value={annualRate} onChange={(e) => setAnnualRate(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Duration (Years)<input type="number" min="1" max="10" value={years} onChange={(e) => setYears(e.target.value)} className="input-field mt-1" /></label>
          <div className="border-t border-white/10 pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span>Monthly Payment</span><strong className="text-[#D6B36A]">{formatCurrency(loan.monthlyPayment)}</strong></div>
            <div className="flex justify-between"><span>Total Interest</span><span>{formatCurrency(loan.totalInterest)}</span></div>
            <div className="flex justify-between"><span>Total Payment</span><span>{formatCurrency(loan.totalPayment)}</span></div>
          </div>
        </div>

        {/* Rental */}
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#D6B36A]">B. Rental Calculator</h2>
          <label className="block text-xs text-neutral-400">Daily Rental Price ($)<input type="number" value={dailyRate} onChange={(e) => setDailyRate(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Number of Days<input type="number" min="1" value={days} onChange={(e) => setDays(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Additional Services ($)<input type="number" value={addons} onChange={(e) => setAddons(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Discount (%)<input type="number" min="0" max="50" value={discountPct} onChange={(e) => setDiscountPct(e.target.value)} className="input-field mt-1" /></label>
          <div className="border-t border-white/10 pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span>Discount Saved</span><span className="text-emerald-400">-{formatCurrency(rental.discountAmount)}</span></div>
            <div className="flex justify-between"><span>Total Rental Cost</span><strong className="text-[#D6B36A]">{formatCurrency(rental.total)}</strong></div>
          </div>
        </div>

        {/* Ownership */}
        <div className="glass-card rounded-2xl p-6 space-y-3">
          <h2 className="font-display text-xl font-bold text-[#D6B36A]">C. Ownership Calculator</h2>
          <label className="block text-xs text-neutral-400">Annual Miles<input type="number" value={annualMiles} onChange={(e) => setAnnualMiles(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Fuel Economy (MPG)<input type="number" value={mpg} onChange={(e) => setMpg(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Monthly Insurance ($)<input type="number" value={insurance} onChange={(e) => setInsurance(e.target.value)} className="input-field mt-1" /></label>
          <label className="block text-xs text-neutral-400">Annual Maintenance ($)<input type="number" value={maintenance} onChange={(e) => setMaintenance(e.target.value)} className="input-field mt-1" /></label>
          <div className="border-t border-white/10 pt-3 space-y-1 text-sm">
            <div className="flex justify-between"><span>Monthly Expenses</span><strong className="text-[#D6B36A]">{formatCurrency(ownership.monthlyTotal)}</strong></div>
            <div className="flex justify-between"><span>Yearly Expenses</span><span>{formatCurrency(ownership.yearlyTotal)}</span></div>
          </div>
        </div>
      </div>
    </div>
  );
}
