import React from "react";
 
export default function RegisterError({ error }) {
    if (!error) return null;
    return <div className="text-red-600 text-sm mb-2 text-center">{error}</div>;
} 