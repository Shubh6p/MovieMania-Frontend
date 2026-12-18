import { Link } from 'react-router-dom';

export default function Footer() {
  return (
    <footer className="bg-[#222] text-gray-400 py-8 text-center">
      <div className="max-w-[1000px] mx-auto">
        <div>
          <p>
            Disclaimer: MovieMania does not host any files on its servers. All point to content
            hosted on third-party websites.
          </p>
          <p>
            MovieMania does not accept responsibility for content hosted on third-party websites and
            does not have any involvement in the same.
          </p>
        </div>
        <div className="mt-4">
          <p>
            &copy; 2025{' '}
            <Link to="/home/" className="text-white hover:text-red-500">
              MovieMania
            </Link>
            . All Rights Reserved.
          </p>
        </div>
        <div className="mt-2">
          <Link to="/contact/" className="text-gray-400 hover:text-red-500">
            Contact Us
          </Link>{' '}
          |{' '}
          <Link to="/about/" className="text-gray-400 hover:text-red-500">
            About Us
          </Link>{' '}
          |{' '}
          <Link to="/follow/" className="text-gray-400 hover:text-red-500">
            Follow Us
          </Link>
        </div>
      </div>
    </footer>
  );
}
