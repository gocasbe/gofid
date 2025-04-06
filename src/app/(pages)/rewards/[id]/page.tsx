import React from 'react';
import { useRouter } from 'next/router';

const RewardDetailsPage = () => {
    const router = useRouter();
    const { id } = router.query;

    if (!id) {
        return <p>Loading...</p>;
    }

    return (
        <div>
            <h1>Reward Details</h1>
            <p>Displaying details for reward ID: {id}</p>
            {/* Add more details or components as needed */}
        </div>
    );
};

export default RewardDetailsPage;