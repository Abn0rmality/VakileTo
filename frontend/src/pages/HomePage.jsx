import Hero from '../components/homePage/Hero';
import HeroCards from '../components/homePage/HeroCards';
import PopularBranchesCarousel from '../components/homePage/PopularBranchesCarousel';
import CityOfficesList from '../components/homePage/CityOfficesList';
import ArticleCarousel from '../components/homePage/ArticleCarousel';

export default function HomePage() {
    return (
        <div className="w-full min-h-screen bg-gray-50">
            <Hero />
            <HeroCards />
            <PopularBranchesCarousel />
            <CityOfficesList />
            <ArticleCarousel />
        </div>
    );
}