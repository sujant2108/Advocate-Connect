'use client';

import { useState, useEffect } from 'react';

type ClientDateProps = {
    dateString: string;
}

export function ClientDate({ dateString }: ClientDateProps) {
    const [formattedDate, setFormattedDate] = useState('');

    useEffect(() => {
        setFormattedDate(new Date(dateString).toLocaleDateString());
    }, [dateString]);

    if (!formattedDate) {
        return null;
    }

    return <span>{formattedDate}</span>;
}
