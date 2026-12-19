export const formatLongDate = (dateValue) =>
    new Date(dateValue).toLocaleDateString('en-US', {
        weekday: 'long',
        month: 'short',
        day: 'numeric',
    });

