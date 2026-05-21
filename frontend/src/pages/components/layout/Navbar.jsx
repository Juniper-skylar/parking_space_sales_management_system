import { useState } from 'react'

const Navbar = () => {
  const [showProfileMenu, setShowProfileMenu] = useState(false)

  return (
    <nav className="bg-white shadow-md px-6 py-3 flex justify-between items-center">
      <h1 className="text-xl font-bold text-blue-600">Smart Parking System</h1>
      <div className="relative">
        <button
          onClick={() => setShowProfileMenu(!showProfileMenu)}
          className="flex items-center space-x-2 focus:outline-none"
        >
          <div className="w-8 h-8 rounded-full bg-blue-500 text-white flex items-center justify-center font-bold">
            A
          </div>
          <span className="text-gray-700">Admin</span>
        </button>
        {showProfileMenu && (
          <div className="absolute right-0 mt-2 w-48 bg-white rounded-md shadow-lg py-1 z-10">
            <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Profile</a>
            <a href="#" className="block px-4 py-2 text-gray-700 hover:bg-gray-100">Settings</a>
          </div>
        )}
      </div>
    </nav>
  )
}

export default Navbar