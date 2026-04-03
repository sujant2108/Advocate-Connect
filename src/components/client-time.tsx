'use client';

import { useState, useEffect } from 'react';

type ClientTimeProps = {
    dateString: string;
}

export function ClientTime({ dateString }: ClientTimeProps) {
    const [formattedTime, setFormattedTime] = useState('');

    useEffect(() => {
        // Render time without seconds
        setFormattedTime(new Date(dateString).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    }, [dateString]);

    if (!formattedTime) {
        return null;
    }

    return <span>{formattedTime}</span>;
}
