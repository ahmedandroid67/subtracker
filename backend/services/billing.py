from decimal import Decimal
from datetime import date
from dateutil.relativedelta import relativedelta


def to_monthly_cost(cost: Decimal, billing_cycle: str) -> Decimal:
    """Convert a subscription cost to its monthly equivalent."""
    if billing_cycle == 'Daily':
        return cost * Decimal('30')
    elif billing_cycle == 'Weekly':
        return cost * Decimal('4.33')
    elif billing_cycle == 'Monthly':
        return cost
    elif billing_cycle == 'Quarterly':
        return cost / Decimal('3')
    elif billing_cycle == 'Yearly':
        return cost / Decimal('12')
    else:
        return Decimal('0.00')


def advance_billing_date(current_date: date, billing_cycle: str, billing_cycle_value: int = 1) -> date:
    """Return the next billing date after one full billing cycle."""
    n = billing_cycle_value or 1
    if billing_cycle == 'Daily':
        return current_date + relativedelta(days=n)
    elif billing_cycle == 'Weekly':
        return current_date + relativedelta(weeks=n)
    elif billing_cycle == 'Monthly':
        return current_date + relativedelta(months=n)
    elif billing_cycle == 'Quarterly':
        return current_date + relativedelta(months=3 * n)
    elif billing_cycle == 'Yearly':
        return current_date + relativedelta(years=n)
    else:
        return current_date
