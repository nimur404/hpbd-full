import HelpsDetailsPage from '@/components/page-sections/helps/HelpsDetailsPage'
import React from 'react'

export default async function page({ params }) {
    const { id } = await params
    return (
        <div>
            <HelpsDetailsPage initialCategory={id} />
            {/* help by category and here show all division then can select division , then show all district then can select district then show all upazila  then can select upazila 

        and then find service provider by category and location 

        then contact tham if it's a volunteer then cantact if organization then go to organization page and then post on this organization page to help form organization */}
        </div>
    )
}
