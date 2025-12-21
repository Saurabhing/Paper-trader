import sys
import json
import yfinance as yf
import feedparser
#Natural Language Toolkit 
from nltk.sentiment.vader import SentimentIntensityAnalyzer

def analyze_market(ticker):
    try:
        # 1. GET PRICE (Yahoo Finance)
        stock = yf.Ticker(ticker)
        hist = stock.history(period="1d")
        
        if hist.empty:
            current_price = 0.0
        else:
            current_price = hist['Close'].iloc[-1]

        # 2. GET NEWS (Google News RSS)
        rss_url = f"https://news.google.com/rss/search?q={ticker}+stock+news"
        feed = feedparser.parse(rss_url)
        
        if feed.entries:
            headline = feed.entries[0].title
        else:
            headline = "No news found."

        # 3. ANALYZE SENTIMENT (REAL MODE)
        vader = SentimentIntensityAnalyzer()
        
        # This line is now ACTIVE. It reads the real news headline.
        score = vader.polarity_scores(headline)['compound']

        # 4. OUTPUT JSON
        result = {
            "ticker": ticker,
            "price": round(current_price, 2),
            "headline": headline,
            "sentiment": score,
            "status": "success"
        }
        print(json.dumps(result))

    except Exception as e:
        print(json.dumps({"status": "error", "message": str(e)}))

if __name__ == "__main__":
    target_ticker = sys.argv[1] if len(sys.argv) > 1 else "AAPL"
    analyze_market(target_ticker)