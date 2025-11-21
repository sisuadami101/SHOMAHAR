import { TrafficLog, UserActivityLog, AdminActivityLog, SecurityAlert, PerformanceMetric } from '../types';

export const performanceMetrics: PerformanceMetric = {
    activeUsers: 132,
    pageLoad: '480ms',
    bounceRate: '32.5%',
};

export const historicalTrafficData = [
    { name: '7 days ago', visitors: 1200 },
    { name: '6 days ago', visitors: 1500 },
    { name: '5 days ago', visitors: 1400 },
    { name: '4 days ago', visitors: 1800 },
    { name: '3 days ago', visitors: 1700 },
    { name: 'Yesterday', visitors: 2100 },
    { name: 'Today', visitors: 2300 },
];

export const trafficByDevice = [
    { name: 'Desktop', value: 65, fill: '#4F46E5' },
    { name: 'Mobile', value: 35, fill: '#818CF8' },
];

export const trafficBySource = [
    { source: 'Direct', visitors: 950, change: '+10%' },
    { source: 'Google', visitors: 820, change: '+15%' },
    { source: 'Facebook', visitors: 410, change: '-5%' },
    { source: 'Referral', visitors: 120, change: '+2%' },
];

export const topPages = [
    { page: '/', visitors: 1500 },
    { page: '/category/Fashion', visitors: 980 },
    { page: '/product/2', visitors: 750 },
    { page: '/cart', visitors: 620 },
];

export const userActivityLogs: UserActivityLog[] = [
    { id: 1, timestamp: '10:35 AM', user: 'siam@example.com', action: 'Login', details: 'Successful login from IP 103.123.45.67' },
    { id: 2, timestamp: '10:36 AM', user: 'siam@example.com', action: 'View Product', details: 'Viewed "Modern Smartwatch Series 8"' },
    { id: 3, timestamp: '10:37 AM', user: 'siam@example.com', action: 'Add to Cart', details: 'Added "Modern Smartwatch" (x1) to cart' },
    { id: 4, timestamp: '10:45 AM', user: 'joya@example.com', action: 'Login', details: 'Successful login' },
    { id: 5, timestamp: '10:50 AM', user: 'siam@example.com', action: 'Checkout', details: 'Completed checkout for order #SOM-76385' },
    { id: 6, timestamp: '11:05 AM', user: 'arifin@example.com', action: 'Update Profile', details: 'Changed phone number' },
    { id: 7, timestamp: '11:15 AM', user: 'joya@example.com', action: 'Add to Cart', details: 'Added "Classic Leather Jacket" (x1) to cart' },
    { id: 8, timestamp: '11:20 AM', user: 'siam@example.com', action: 'Logout', details: 'User logged out' },
];

export const adminActivityLogs: AdminActivityLog[] = [
    { id: 1, timestamp: '09:15 AM', admin: 'admin@shomahar.com', action: 'Verify Payment', target: 'Order #SOM-75833', isHighRisk: false },
    { id: 2, timestamp: '09:30 AM', admin: 'staff@shomahar.com', action: 'Update Order', target: 'Order #SOM-76192 to Shipped', isHighRisk: false },
    { id: 3, timestamp: '10:05 AM', admin: 'admin@shomahar.com', action: 'Edit Product', target: 'Product ID #3', isHighRisk: false },
    { id: 4, timestamp: '11:00 AM', admin: 'admin@shomahar.com', action: 'Delete Product', target: 'Product ID #99 (Obsolete)', isHighRisk: true },
    { id: 5, timestamp: '11:25 AM', admin: 'staff@shomahar.com', action: 'Update Order', target: 'Order #SOM-75833 to Processing', isHighRisk: false },
    { id: 6, timestamp: '11:45 AM', admin: 'admin@shomahar.com', action: 'User Ban', target: 'user@spammer.com', isHighRisk: true },
];

export const securityAlerts: SecurityAlert[] = [
    { id: 1, timestamp: '08:30 AM', type: 'Failed Logins', details: '5 failed login attempts for user admin@shomahar.com from IP 192.168.1.100', severity: 'High' },
    { id: 2, timestamp: '10:51 AM', type: 'Unusual Order', details: 'Order #SOM-76385 for ৳50,000 is 5x larger than user\'s average.', severity: 'Medium' },
    { id: 3, timestamp: '11:10 AM', type: 'Traffic Spike', details: 'Traffic from referral "shady-deals.com" increased by 300%', severity: 'Medium' },
    { id: 4, timestamp: '11:55 AM', type: 'Failed Logins', details: '3 failed login attempts for user joya@example.com', severity: 'Low' },
];
