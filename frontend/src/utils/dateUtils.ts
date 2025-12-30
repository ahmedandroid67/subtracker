import { User } from '../types';

export const formatDate = (dateString: string, user: User | null): string => {
    const date = new Date(dateString);
    const format = user?.date_format || 'DD/MM/YYYY';

    const day = date.getDate().toString().padStart(2, '0');
    const month = (date.getMonth() + 1).toString().padStart(2, '0');
    const year = date.getFullYear();

    if (format === 'MM/DD/YYYY') return `${month}/${day}/${year}`;
    if (format === 'YYYY-MM-DD') return `${year}-${month}-${day}`;
    return `${day}/${month}/${year}`;
};
