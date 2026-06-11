/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
*/
import { useUI } from '../lib/state';
import { useAuth } from '../lib/auth';
import { LogOut, Settings } from 'lucide-react';

export default function Header() {
  const { toggleSidebar } = useUI();
  const { user, signOut } = useAuth();

  return (
    <header className="flex items-center justify-between p-4 bg-transparent">
      <div className="header-left">
        <img
          src="https://eburon.ai/icon-eburon.svg"
          alt="Eburon Logo"
          className="h-8 w-auto object-contain"
          referrerPolicy="no-referrer"
        />
      </div>
      <div className="header-right flex items-center gap-4">
        {user && (
          <div className="hidden md:flex items-center gap-2 mr-2">
            <span className="text-xs text-gray-400 bg-gray-800/50 px-2 py-1 rounded-full border border-gray-700">
              {user.email}
            </span>
          </div>
        )}
        <button
          className="settings-button p-2 text-gray-400 hover:text-white hover:bg-gray-800 rounded-full transition-colors"
          onClick={toggleSidebar}
          aria-label="Settings"
          title="Settings"
        >
          <Settings size={24} />
        </button>
        <button
          className="sign-out-button p-2 text-gray-400 hover:text-red-400 hover:bg-gray-800 rounded-full transition-colors"
          onClick={() => signOut()}
          aria-label="Sign Out"
          title="Sign Out"
        >
          <LogOut size={24} />
        </button>
      </div>
    </header>
  );
}
