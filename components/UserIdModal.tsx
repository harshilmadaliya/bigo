'use client'
import axios from "axios";
import { useState, useEffect } from "react";

export default function UserIdModal({ onClose, email , name , image } : any) {
  const [userId, setUserId] = useState("");
  const [isAvailable, setIsAvailable] = useState(null);
  const [loading, setLoading] = useState(false);

  // 🔍 Check uniqueness while typing
  useEffect(() => {
    if (!userId) return;

    const delay = setTimeout(async () => {
      setLoading(true);

      const res = await axios.get(`/api/login/isUserIdAvaiable?userId=${userId}`);
      const data = await res.data;

      setIsAvailable(data.available);
      setLoading(false);
    }, 500); // debounce

    return () => clearTimeout(delay);
  }, [userId]);

  const handleSubmit = async () => {
    if (!isAvailable) return;

    await axios.post("/api/login/setUserId", {
        name : name,
        email:email,
        image : image,
        userId : userId
    });

    onClose();
  };

  return (
    <div className="fixed inset-0 bg-black/50 flex items-center justify-center">
      <div className="bg-white p-6 rounded-xl w-[300px]">
        <h2>Select User ID</h2>

        <input
          value={userId}
          onChange={(e) => setUserId(e.target.value)}
          placeholder="Enter userId"
          className="border p-2 w-full mt-2"
        />

        {loading && <p>Checking...</p>}
        {isAvailable === true && <p className="text-green-500">Available ✅</p>}
        {isAvailable === false && <p className="text-red-500">Taken ❌</p>}

        <button
          onClick={handleSubmit}
          disabled={!isAvailable}
          className="mt-4 bg-blue-500 text-white px-4 py-2 rounded"
        >
          Submit
        </button>
      </div>
    </div>
  );
}