import { createContext, useContext, useEffect, useState } from "react";

const defaultFolders = [
  { id: "romance", name: "Romance", movies: [] },
  { id: "action", name: "Action", movies: [] },
  { id: "comedy", name: "Comedy", movies: [] },
  { id: "drama", name: "Drama", movies: [] },
];

const WishlistContext = createContext(null);

export const WishlistProvider = ({ children }) => {
  const [folders, setFolders] = useState(() => {
    const savedFolders = localStorage.getItem("wishlistFolders");
    return savedFolders ? JSON.parse(savedFolders) : defaultFolders;
  });

  useEffect(() => {
    localStorage.setItem("wishlistFolders", JSON.stringify(folders));
  }, [folders]);

  const addMovieToFolder = (folderId, movieId) => {
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? { ...folder, movies: [...new Set([...folder.movies, movieId])] }
          : folder
      )
    );
  };

  const removeMovieFromFolder = (folderId, movieId) => {
    setFolders((prev) =>
      prev.map((folder) =>
        folder.id === folderId
          ? { ...folder, movies: folder.movies.filter((id) => String(id) !== String(movieId)) }
          : folder
      )
    );
  };

  const addFolder = (name) => {
    const trimmed = name.trim();
    if (!trimmed) return;

    const id = trimmed.toLowerCase().replace(/\s+/g, "-");
    setFolders((prev) => {
      if (prev.some((folder) => folder.id === id)) return prev;
      return [...prev, { id, name: trimmed, movies: [] }];
    });
  };

  return (
    <WishlistContext.Provider value={{ folders, addMovieToFolder, removeMovieFromFolder, addFolder }}>
      {children}
    </WishlistContext.Provider>
  );
};

export const useWishlist = () => {
  const context = useContext(WishlistContext);
  if (!context) {
    throw new Error("useWishlist must be used inside WishlistProvider");
  }
  return context;
};













