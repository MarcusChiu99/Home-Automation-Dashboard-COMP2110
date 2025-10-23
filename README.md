# COMP2110 Portal - Starter

This is the starter repository for the COMP2110 Portal front end assignment 2023. This was a University assesment task where we were taksed to  implement a home automation portal that can display
a collection of **widgets** that show devices or sensors or other kinds of information.  This is inspired by the [Home Assistant](https://www.home-assistant.io/) project, an open source home automation toolkit.


I was also responsible for creating the token authorisor. I created a const Token in login-widget sends the authroised token into the response header grantiong access to the data this was also copied onto every widget so thet they could fetch the data from the api by exporting and importing the token from login-widget. If the token were to expire it is easy to change the token in login-widget and it will automatically update the token for all the other widgets. Additonally creating all the widgets and applying tyhem to work with the given API while also usuing CSS to style them.
