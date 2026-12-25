
pipeline {
    agent any

    environment {
        WEB_APP_URL = 'https://awesomeqa.com/ui/'
    }

    stages {
        stage('Checkout') {
            steps {
                echo 'Source code checked out from GitHub'
                sh 'git --version'
            }
        }

        stage('Build Docker Image') {
            steps {
                echo 'Building Playwright Docker image...'
                sh 'docker build -t playwright-opencart .'
            }
        }

        stage('Run E2E Tests') {
            steps {
                withCredentials([
                    string(credentialsId: 'fakestore-username', variable: 'USERNAME'),
                    string(credentialsId: 'fakestore-password', variable: 'PASSWORD')
                ]) {
                    sh '''
                        set +x
                        docker run --rm \
                          -e "USERNAME=$USERNAME" \
                          -e "PASSWORD=$PASSWORD" \
                          -e "WEB_APP_URL=$WEB_APP_URL" \
                          playwright-opencart e2e
                    '''
                }
            }
        }
    }

    post {
        success {
            echo 'Playwright E2E tests completed successfully!'
        }
        failure {
            echo 'Playwright E2E tests failed. Check the console output.'
        }
    }
}
