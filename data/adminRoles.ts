import { Role, PermissionModule } from '../types';

export const permissionModules: PermissionModule[] = [
    {
        key: 'dashboard',
        name: 'Dashboard',
        actions: [
            { key: 'view', description: 'View dashboard analytics' },
        ],
    },
    {
        key: 'products',
        name: 'Products',
        actions: [
            { key: 'view', description: 'View product list' },
            { key: 'create', description: 'Add new products' },
            { key: 'edit', description: 'Edit existing products' },
            { key: 'delete', description: 'Delete products' },
            { key: 'publish', description: 'Change product status' },
            { key: 'export', description: 'Export product data' },
        ],
    },
    {
        key: 'orders',
        name: 'Orders',
        actions: [
            { key: 'view', description: 'View order list' },
            { key: 'edit', description: 'Update order status & details' },
            { key: 'delete', description: 'Cancel/delete orders' },
            { key: 'export', description: 'Export order data' },
        ],
    },
    {
        key: 'users',
        name: 'Users',
        actions: [
            { key: 'view', description: 'View user list' },
            { key: 'create', description: 'Add new users' },
            { key: 'edit', description: 'Edit user profiles & status' },
            { key: 'delete', description: 'Delete users' },
        ],
    },
    {
        key: 'finance',
        name: 'Finance',
        actions: [
            { key: 'view', description: 'View financial reports & payments' },
            { key: 'edit', description: 'Verify payments' },
        ],
    },
    {
        key: 'settings',
        name: 'Settings',
        actions: [
            { key: 'view', description: 'View settings' },
            { key: 'edit', description: 'Change site settings' },
        ],
    },
];

export const adminRoles: Role[] = [
    {
        id: 'admin',
        name: 'Administrator',
        description: 'Has full access to all sections of the admin panel.',
        isCore: true,
        permissions: {
            dashboard: ['view'],
            products: ['view', 'create', 'edit', 'delete', 'publish', 'export'],
            orders: ['view', 'edit', 'delete', 'export'],
            users: ['view', 'create', 'edit', 'delete'],
            finance: ['view', 'edit'],
            settings: ['view', 'edit'],
        },
    },
    {
        id: 'store_manager',
        name: 'Store Manager',
        description: 'Manages products, orders, and inventory.',
        isCore: false,
        permissions: {
            dashboard: ['view'],
            products: ['view', 'create', 'edit', 'publish', 'export'],
            orders: ['view', 'edit', 'export'],
            users: ['view'],
            finance: [],
            settings: [],
        },
    },
    {
        id: 'finance_manager',
        name: 'Finance Manager',
        description: 'Manages payments, refunds, and financial reporting.',
        isCore: false,
        permissions: {
            dashboard: ['view'],
            products: [],
            orders: ['view', 'export'],
            users: [],
            finance: ['view', 'edit'],
            settings: [],
        },
    },
    {
        id: 'content_editor',
        name: 'Content Editor',
        description: 'Manages product descriptions, CMS pages, and marketing content.',
        isCore: false,
        permissions: {
            dashboard: [],
            products: ['view', 'edit'],
            orders: [],
            users: [],
            finance: [],
            settings: [],
        },
    },
    {
        id: 'support_agent',
        name: 'Support Agent',
        description: 'Assists customers with orders and account issues.',
        isCore: false,
        permissions: {
            dashboard: [],
            products: ['view'],
            orders: ['view', 'edit'],
            users: ['view', 'edit'],
            finance: [],
            settings: [],
        },
    },
];
