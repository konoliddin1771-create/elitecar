export function formatCurrency(value) {
  const num = Number(value || 0);
  return new Intl.NumberFormat('en-US', {
    style: 'currency',
    currency: 'USD',
    maximumFractionDigits: 0,
  }).format(num);
}

export function formatNumber(value) {
  return new Intl.NumberFormat('en-US').format(Number(value || 0));
}

export function calculateLoan({ price, downPayment, annualRate, years }) {
  const principal = Math.max(0, Number(price || 0) - Number(downPayment || 0));
  const months = Math.max(1, Number(years || 1) * 12);
  const monthlyRate = Number(annualRate || 0) / 100 / 12;

  if (principal === 0) {
    return { principal: 0, monthlyPayment: 0, totalInterest: 0, totalPayment: 0 };
  }

  if (monthlyRate === 0) {
    const monthlyPayment = principal / months;
    return {
      principal,
      monthlyPayment,
      totalInterest: 0,
      totalPayment: principal,
    };
  }

  const factor = Math.pow(1 + monthlyRate, months);
  const monthlyPayment = (principal * (monthlyRate * factor)) / (factor - 1);
  const totalPayment = monthlyPayment * months;
  const totalInterest = Math.max(0, totalPayment - principal);

  return { principal, monthlyPayment, totalInterest, totalPayment };
}

export function calculateRentalCost({ dailyRate, days, addonsTotal = 0, discountPercent = 0 }) {
  const safeDays = Math.max(1, Number(days || 1));
  const base = Number(dailyRate || 0) * safeDays;
  const autoTierDiscount = safeDays >= 30 ? 0.22 : safeDays >= 7 ? 0.1 : 0;
  const effectiveDiscount = Math.max(autoTierDiscount, Number(discountPercent || 0) / 100);
  const discountAmount = base * effectiveDiscount;
  const total = Math.max(0, base - discountAmount + Number(addonsTotal || 0));
  return {
    days: safeDays,
    base,
    effectiveDiscountPercent: Math.round(effectiveDiscount * 100),
    discountAmount,
    addonsTotal: Number(addonsTotal || 0),
    total,
  };
}

export function calculateOwnership({
  annualMiles = 12000,
  mpg = 16,
  fuelPricePerGallon = 4.5,
  monthlyInsurance = 320,
  annualMaintenance = 2800,
  depreciationAnnual = 14000,
}) {
  const gallonsPerYear = annualMiles / Math.max(1, mpg);
  const annualFuel = gallonsPerYear * fuelPricePerGallon;
  const annualInsurance = monthlyInsurance * 12;
  const yearlyTotal = annualFuel + annualInsurance + Number(annualMaintenance) + Number(depreciationAnnual);
  const monthlyTotal = yearlyTotal / 12;
  return {
    monthlyFuel: annualFuel / 12,
    monthlyInsurance,
    monthlyMaintenance: Number(annualMaintenance) / 12,
    monthlyDepreciation: Number(depreciationAnnual) / 12,
    monthlyTotal,
    yearlyTotal,
  };
}
