export const suggestPriority = (title) => {
    const highKeywords = ['exam', 'urgent', 'priority', 'immediate', 'asap', 'deadline'];
    const mediumKeywords = ['meeting', 'call', 'study', 'work'];

    const lowerTitle = title.toLowerCase();

    if (highKeywords.some(word => lowerTitle.includes(word))) return 'HIGH';
    if (mediumKeywords.some(word => lowerTitle.includes(word))) return 'MEDIUM';
    
    return 'LOW'; // Default
};