
import { useMemo, useState } from 'react';

const money = (value) =>
    new Intl.NumberFormat('en-IN', {
        style: 'currency',
        currency: 'INR',
        maximumFractionDigits: 0,
    }).format(value);

export default function EmiCalculator() {

    const [amount, setAmount] = useState('500000');
    const [rate, setRate] = useState('8.5');
    const [years, setYears] = useState('5');
    const [errors, setErrors] = useState({});
    const result = useMemo(() => {

        const principal = Number(amount);
        const annualRate = Number(rate);
        const tenureYears = Number(years);

        if (
            !amount || !rate || !years ||
            !Number.isFinite(principal) ||
            !Number.isFinite(annualRate) ||
            !Number.isFinite(tenureYears) ||
            principal <= 0 ||
            annualRate < 0 ||
            tenureYears <= 0
        ) {
            return null;
        }

        const months = tenureYears * 12;
        const monthlyRate = annualRate / 12 / 100;
        let emi;

        if (monthlyRate === 0) {
            emi = principal / months;
        } else {
            emi = principal * monthlyRate * Math.pow(1 + monthlyRate, months) / (Math.pow(1 + monthlyRate, months) - 1);
        }

        const totalPayment = emi * months;
        const totalInterest = totalPayment - principal;

        return { emi, totalInterest, totalPayment};

    }, [amount, rate, years]);


    // Input Validation
    function validate() {
        const next = {};
        const principal = Number(amount);
        const annualRate = Number(rate);
        const tenureYears = Number(years);

        if (
            amount.trim() === '' ||
            !Number.isFinite(principal) ||
            principal <= 0
        ) {
            next.amount = 'Enter a valid loan amount greater than 0.';
        }

        if (
            rate.trim() === '' ||
            !Number.isFinite(annualRate) ||
            annualRate < 0 ||
            annualRate > 100
        ) {
            next.rate = 'Interest rate must be between 0 and 100%.';
        }

        if (
            years.trim() === '' ||
            !Number.isFinite(tenureYears) ||
            tenureYears <= 0 ||
            tenureYears > 30
        ) {
            next.years = 'Tenure must be greater than 0 and up to 30 years.';
        }

        setErrors(next);
        return Object.keys(next).length === 0;
    }


    function handleSubmit(event) {
        event.preventDefault();
        validate();
    }


    function update(setter, key) {
        return (event) => {
            setter(event.target.value);
            setErrors((current) => ({
                ...current,
                [key]: undefined
            }));
        };
    }


    return (
        <section className="calculator">
            <div className="intro">
                <span className="eyebrow">PLAN YOUR LOAN</span>
                <h1>Credit Samadhan Loan EMI Calculator</h1>
                <p>Calculate your monthly EMI and total interest.</p>
            </div>
            <form onSubmit={handleSubmit} noValidate>
                <div className="fields">
                    <label>
                        Loan Amount (₹)
                        <input
                            type="number"
                            min="1"
                            value={amount}
                            onChange={update(setAmount, 'amount')}
                        />

                        {errors.amount && (
                            <small className="error">
                                {errors.amount}
                            </small>
                        )}
                    </label>


                    {/* Interest Rate */}
                    <label>
                        Annual Interest Rate (%)

                        <input
                            type="number"
                            min="0"
                            max="100"
                            step="0.1"
                            value={rate}
                            onChange={update(setRate, 'rate')}
                        />

                        {errors.rate && (
                            <small className="error">
                                {errors.rate}
                            </small>
                        )}
                    </label>


                    {/* Loan Tenure */}
                    <label>
                        Loan Tenure (Years)

                        <input
                            type="number"
                            min="0.1"
                            max="30"
                            step="0.5"
                            value={years}
                            onChange={update(setYears, 'years')}
                        />

                        {errors.years && (
                            <small className="error">
                                {errors.years}
                            </small>
                        )}
                    </label>

                </div>

                <button type="submit">
                    Validate Inputs
                </button>

            </form>


            {/* Calculation Results */}
            <div className="results" aria-live="polite">

                <div className="emi-card">

                    <span>Monthly EMI</span>

                    <strong>
                        {result && Object.keys(errors).length === 0
                            ? money(result.emi)
                            : '—'}
                    </strong>

                    <small>
                        {Number(years) > 0
                            ? Number(years) * 12
                            : '—'} monthly payments
                    </small>

                </div>


                <div className="result-row">
                    <span>Total Interest</span>

                    <strong>
                        {result && Object.keys(errors).length === 0
                            ? money(result.totalInterest)
                            : '—'}
                    </strong>
                </div>


                <div className="result-row">
                    <span>Total Amount Payable</span>

                    <strong>
                        {result && Object.keys(errors).length === 0
                            ? money(result.totalPayment)
                            : '—'}
                    </strong>
                </div>

            </div>

            <p className="note">
                This is an estimated calculation.
                Actual loan costs may vary.
            </p>

        </section>
    );
}
