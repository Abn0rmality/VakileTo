import React from "react";
 
export default function RegisterSuccess({ success }) {
    if (!success) return null;
    return <div className="text-green-600 text-sm mb-2 text-center">{success}</div>;
} 