
import React from 'react';
import ResponsiveTable from '../components/ResponsiveTable';
import { useShop } from '../../hooks/useShop';
import { Review } from '../../types';
import StarIcon from '../../components/icons/StarIcon';

const ReviewsPage: React.FC = () => {
    const { reviews, updateReviewStatus, deleteReview } = useShop();

    const handleStatusChange = (reviewId: number, newStatus: Review['status']) => {
        updateReviewStatus(reviewId, newStatus);
    };
    
    const getStatusColor = (status: Review['status']) => {
        switch(status) {
            case 'Approved': return 'bg-green-100 text-green-800 dark:bg-green-900/50 dark:text-green-300';
            case 'Pending': return 'bg-yellow-100 text-yellow-800 dark:bg-yellow-900/50 dark:text-yellow-300';
            case 'Rejected': return 'bg-red-100 text-red-800 dark:bg-red-900/50 dark:text-red-300';
            default: return 'bg-gray-100 text-gray-800';
        }
    };

    return (
        <div>
            <h1 className="text-3xl font-bold mb-6">Review Management</h1>
             <ResponsiveTable<Review>
                headers={['ID', 'Customer', 'Product ID', 'Rating', 'Comment', 'Status', 'Actions']}
                data={reviews}
                renderRow={(review) => (
                     <tr key={review.id} className="bg-white dark:bg-gray-800 border-b dark:border-gray-700">
                        <td className="px-6 py-4">{review.id}</td>
                        <td className="px-6 py-4 font-medium">{review.author}</td>
                        <td className="px-6 py-4 text-sm">{review.productId}</td>
                        <td className="px-6 py-4 flex items-center">
                            {[...Array(review.rating)].map((_,i) => <StarIcon key={i} className="w-4 h-4 text-yellow-400 fill-current"/>)}
                        </td>
                        <td className="px-6 py-4 text-sm max-w-xs truncate">{review.comment}</td>
                        <td className="px-6 py-4">
                            <select value={review.status} onChange={e => handleStatusChange(review.id, e.target.value as Review['status'])} className={`p-1 rounded text-xs border-transparent focus:outline-none focus:ring-2 focus:ring-primary-500 ${getStatusColor(review.status)}`}>
                                <option value="Pending">Pending</option>
                                <option value="Approved">Approved</option>
                                <option value="Rejected">Rejected</option>
                            </select>
                        </td>
                        <td className="px-6 py-4">
                            <button onClick={() => deleteReview(review.id)} className="font-medium text-red-600 dark:text-red-500 hover:underline">Delete</button>
                        </td>
                    </tr>
                )}
            />
        </div>
    );
};

export default ReviewsPage;
