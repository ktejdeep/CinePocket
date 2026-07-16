import './App.css'
import Hero      from './Pages/Hero/Hero'
import About     from './Pages/About/About'
import Movies    from './Pages/Movies/Movies'
import Wishlist  from './Pages/Wishlist/Wishlist'
import FolderView from './Pages/FolderView/FolderView'
import Navbar    from './Components/Navbar/Navbar'
import { BrowserRouter, Routes, Route, Navigate } from "react-router-dom"

function App() {
  return (
    <BrowserRouter>
      <Navbar />
      <Routes>
        <Route path="/"                   element={<Hero />} />
        <Route path="/about"              element={<About />} />
        <Route path="/movies"             element={<Movies />} />
        {/* Legacy /search → /movies so old bookmarks still work */}
        <Route path="/search"             element={<Navigate to="/movies" replace />} />
        <Route path="/wishlist"           element={<Wishlist />} />
        <Route path="/wishlist/:folderId" element={<FolderView />} />
      </Routes>
    </BrowserRouter>
  )
}

export default App
